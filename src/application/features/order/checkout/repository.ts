import type { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import type { Order } from '../../../../domain/order/order.domain.js'
import { Product, type ProductProps } from '../../../../domain/product/product.domain.js'
import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

type ProductRow = Omit<ProductProps, 'categoryIDs' | 'tagIDs'>

export class OrderCheckoutRepository {
	constructor(private readonly database: DatabasePort) {}

	/** Tudo que `work` gravar entra numa transação só. */
	inTransaction<T>(work: (repository: OrderCheckoutRepository) => Promise<T>): Promise<T> {
		return this.database.transaction((database: DatabasePort) => work(new OrderCheckoutRepository(database)))
	}

	async findStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>('SELECT * FROM `Store` WHERE code = :code LIMIT 1', {
			code: Store.codeFromPublicSlug(slug),
		})
		return row ? Store.restore(row) : null
	}

	/** Trava a linha da loja até o fim da transação: dois pedidos ao mesmo tempo não pegam o mesmo número. */
	async lockStoreBySlug(slug: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>(
			'SELECT * FROM `Store` WHERE code = :code LIMIT 1 FOR UPDATE',
			{ code: Store.codeFromPublicSlug(slug) },
		)
		return row ? Store.restore(row) : null
	}

	/** Produtos ativos do cardápio ativo: o checkout só aceita esses. Categorias e tags não importam aqui. */
	async findSellable(storeID: string): Promise<Product[]> {
		const rows = await this.database.query<ProductRow>(
			`SELECT p.id, p.name, p.description, p.priceCents, p.active, p.createdAt, p.updatedAt, p.storeID
				FROM \`Product\` p
				JOIN \`MenuProduct\` mp ON mp.productID = p.id
				JOIN \`Menu\` m ON m.id = mp.menuID AND m.active = TRUE
				WHERE p.storeID = :storeID AND p.active = TRUE`,
			{ storeID },
		)
		return rows.map((row) => Product.restore({ ...row, categoryIDs: [], tagIDs: [] }))
	}

	async saveOrderSequence(store: Store): Promise<void> {
		const { id, orderSequence } = store.toJSON()
		await this.database.execute('UPDATE `Store` SET orderSequence = :orderSequence WHERE id = :id', {
			id,
			orderSequence,
		})
	}

	async insertOrder(order: Order): Promise<void> {
		const props = order.toJSON()
		await this.database.execute(
			`INSERT INTO \`Order\`
					(id, number, customerAuthUserID, storeName, storeSlug, storePhone, customerName, customerPhone,
					fulfillment, deliveryAddress, deliveryDistanceKm, subtotalCents, deliveryFeeCents, totalCents,
					status, createdAt, storeID)
				VALUES
					(:id, :number, :customerAuthUserID, :storeName, :storeSlug, :storePhone, :customerName, :customerPhone,
					:fulfillment, :deliveryAddress, :deliveryDistanceKm, :subtotalCents, :deliveryFeeCents, :totalCents,
					:status, :createdAt, :storeID)`,
			{ ...props, deliveryAddress: props.deliveryAddress ? JSON.stringify(props.deliveryAddress) : null },
		)

		for (const item of props.items)
			await this.database.execute(
				`INSERT INTO \`OrderItem\`
						(id, productID, name, description, unitPriceCents, quantity, subtotalCents, position, orderID)
					VALUES
						(:id, :productID, :name, :description, :unitPriceCents, :quantity, :subtotalCents, :position, :orderID)`,
				{ ...item, orderID: props.id },
			)

		for (const event of props.events)
			await this.database.execute(
				`INSERT INTO \`OrderStatusEvent\` (id, status, actor, actorName, createdAt, orderID)
					VALUES (:id, :status, :actor, :actorName, :createdAt, :orderID)`,
				{ ...event, orderID: props.id },
			)
	}

	async saveCustomerContact(profile: CustomerProfile): Promise<void> {
		await this.database.execute(
			`UPDATE \`CustomerProfile\`
				SET phone = :phone, addressPostalCode = :addressPostalCode, addressStreet = :addressStreet,
					addressNumber = :addressNumber, addressComplement = :addressComplement,
					addressDistrict = :addressDistrict, addressCity = :addressCity, addressState = :addressState,
					updatedAt = :updatedAt
				WHERE authUserID = :authUserID`,
			profile.toJSON(),
		)
	}
}
