import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import type { DeliveryQuote } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import { DomainError } from '../../../../domain/domain.error.js'
import { Order, type OrderLine } from '../../../../domain/order/order.domain.js'
import type { Product } from '../../../../domain/product/product.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import type { GeocodingPort } from '../../../ports/geocoding.port.js'
import { NotFoundError } from '../../../errors.js'
import type { OrderCheckoutInput } from './input.js'
import { OrderCheckoutOutput } from './output.js'
import type { OrderCheckoutRepository } from './repository.js'

export class OrderCheckoutUseCase {
	constructor(
		private readonly repository: OrderCheckoutRepository,
		private readonly geocoding: GeocodingPort,
	) {}

	async execute(
		profile: CustomerProfile,
		input: OrderCheckoutInput,
		now: Date = new Date(),
	): Promise<OrderCheckoutOutput> {
		const store = await this.repository.findStoreBySlug(input.storeSlug)
		if (!store) throw new NotFoundError('Não encontramos esta loja.')
		this.assertAcceptsOrder(store, input, now)

		const lines = this.buildLines(await this.repository.findSellable(store.id), input)
		// fora da transação: geocodificar é chamada de rede, não pode segurar a trava da loja
		const deliveryQuote = await this.quoteDelivery(store, input)

		const placed = await this.repository.inTransaction(async (repository) => {
			const lockedStore = await repository.lockStoreBySlug(input.storeSlug)
			if (!lockedStore) throw new NotFoundError('Não encontramos esta loja.')
			const order = Order.place(
				{
					number: lockedStore.takeOrderNumber(),
					store: {
						id: lockedStore.id,
						name: lockedStore.name,
						slug: lockedStore.publicSlug,
						phone: lockedStore.phone,
					},
					customer: { authUserID: profile.authUserID, name: profile.name, phone: input.customerPhone },
					fulfillment: input.fulfillment,
					deliveryAddress: input.deliveryAddress,
					deliveryQuote,
					lines,
				},
				now,
			)

			profile.rememberCheckout(input.customerPhone, input.deliveryAddress, now)
			await repository.saveOrderSequence(lockedStore)
			await repository.insertOrder(order)
			await repository.saveCustomerContact(profile)
			return order
		})

		return new OrderCheckoutOutput(placed)
	}

	private assertAcceptsOrder(store: Store, input: OrderCheckoutInput, now: Date): void {
		if (!store.isOpen(now)) throw new DomainError('A loja fechou agora há pouco. Tente de novo quando ela abrir.')
		if (!store.enabledFulfillments.includes(input.fulfillment))
			throw new DomainError('A loja não está atendendo dessa forma agora. Escolha outra.')
	}

	/** Preço e nome vêm do cadastro, nunca do carrinho. */
	private buildLines(sellable: Product[], input: OrderCheckoutInput): OrderLine[] {
		return input.lines.map((line) => {
			const product = sellable.find((item) => item.id === line.productID)
			if (!product) throw new DomainError('Um dos produtos saiu do cardápio. Revise o carrinho.')

			return {
				productID: product.id,
				name: product.name,
				description: product.description,
				unitPriceCents: product.priceCents,
				quantity: line.quantity,
			}
		})
	}

	/** Fora da transação: geocodificar é chamada de rede. A taxa mostrada antes não vale, vale esta. */
	private async quoteDelivery(store: Store, input: OrderCheckoutInput): Promise<DeliveryQuote | null> {
		if (!input.deliveryAddress) return null
		if (!store.fulfillmentSettings.delivery) throw new DomainError('Esta loja não está fazendo entregas.')

		const destination = await this.geocoding.locate(input.deliveryAddress)
		if (!destination) throw new DomainError('Não achamos esse endereço no mapa. Confira a rua, o número e o CEP.')
		return store.quoteDelivery(destination)
	}
}
