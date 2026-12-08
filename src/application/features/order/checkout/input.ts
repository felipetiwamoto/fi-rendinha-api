import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import { Fulfillment } from '../../../../domain/order/order.domain.js'
import { ValidationError } from '../../../errors.js'
import { parseID, parseInteger, parseOption, parseText } from '../../../validation/common.validation.js'
import { parseDeliveryAddress, parsePhone } from '../../../validation/contact.validation.js'

type LineData = {
	productId?: unknown
	quantity?: unknown
}

type Data = {
	storeSlug?: unknown
	fulfillment?: unknown
	items?: unknown
	customerPhone?: unknown
	deliveryAddress?: unknown
}

export type CheckoutLine = {
	productID: string
	quantity: number
}

const MAX_LINES = 50
const MAX_QUANTITY = 99

/** O cliente manda só o que escolheu; preços, nomes e totais o servidor busca e calcula. */
export class OrderCheckoutInput {
	readonly storeSlug: string
	readonly fulfillment: Fulfillment
	readonly lines: CheckoutLine[]
	readonly customerPhone: string
	readonly deliveryAddress: DeliveryAddress | null

	constructor(data: Data) {
		this.storeSlug = parseText(data?.storeSlug, { min: 1, max: 60, message: 'Não encontramos esta loja.' })
		this.fulfillment = parseOption(data?.fulfillment, Object.values(Fulfillment), 'Escolha como quer receber.')
		this.lines = OrderCheckoutInput.parseLines(data?.items)
		this.customerPhone = parsePhone(data?.customerPhone)
		this.deliveryAddress =
			this.fulfillment === Fulfillment.DELIVERY ? parseDeliveryAddress(data?.deliveryAddress) : null
	}

	/** Mesmo produto em duas linhas vira uma só, somando a quantidade. */
	private static parseLines(value: unknown): CheckoutLine[] {
		if (!Array.isArray(value) || value.length === 0) throw new ValidationError('Seu carrinho está vazio.')
		if (value.length > MAX_LINES) throw new ValidationError(`Um pedido aceita até ${MAX_LINES} itens diferentes.`)

		const lines = new Map<string, number>()
		for (const item of value as LineData[]) {
			const productID = parseID(item?.productId, 'Um dos produtos do carrinho é inválido.')
			const quantity = parseInteger(item?.quantity, {
				min: 1,
				max: MAX_QUANTITY,
				message: `A quantidade de cada item vai de 1 a ${MAX_QUANTITY}.`,
			})
			lines.set(productID, (lines.get(productID) ?? 0) + quantity)
		}

		const merged = [...lines].map(([productID, quantity]) => ({ productID, quantity }))
		if (merged.some((line) => line.quantity > MAX_QUANTITY))
			throw new ValidationError(`A quantidade de cada item vai de 1 a ${MAX_QUANTITY}.`)
		return merged
	}
}
