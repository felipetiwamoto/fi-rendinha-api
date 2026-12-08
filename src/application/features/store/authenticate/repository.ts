import { Store, type StoreProps } from '../../../../domain/store/store.domain.js'
import type { DatabasePort } from '../../../ports/database.port.js'

export class StoreAuthenticateRepository {
	constructor(private readonly database: DatabasePort) {}

	async findByAuthUserID(authUserID: string): Promise<Store | null> {
		const [row] = await this.database.query<StoreProps>(
			'SELECT * FROM `Store` WHERE authUserID = :authUserID LIMIT 1',
			{ authUserID },
		)
		return row ? Store.restore(row) : null
	}

	/** IGNORE: duas primeiras requisições em paralelo não derrubam uma à outra; quem chegar depois só lê. */
	async createIgnoringDuplicate(store: Store): Promise<void> {
		const props = store.toJSON()
		await this.database.execute(
			`INSERT IGNORE INTO \`Store\`
					(id, authUserID, slug, code, name, phone, address, timezone, latitude, longitude,
					menuPageTitle, menuPageDescription, servicesPageTitle, servicesPageDescription,
					openingMode, openingSchedule, dineInEnabled, pickupEnabled, deliveryEnabled,
					deliveryBaseFeeCents, deliveryPerKmCents, deliveryMaxDistanceKm,
					servicesEnabled, serviceSchedule, serviceCapacity, serviceSlotMinutes,
					orderSequence, appointmentSequence, createdAt, updatedAt)
				VALUES
					(:id, :authUserID, :slug, :code, :name, :phone, :address, :timezone, :latitude, :longitude,
					:menuPageTitle, :menuPageDescription, :servicesPageTitle, :servicesPageDescription,
					:openingMode, :openingSchedule, :dineInEnabled, :pickupEnabled, :deliveryEnabled,
					:deliveryBaseFeeCents, :deliveryPerKmCents, :deliveryMaxDistanceKm,
					:servicesEnabled, :serviceSchedule, :serviceCapacity, :serviceSlotMinutes,
					:orderSequence, :appointmentSequence, :createdAt, :updatedAt)`,
			{
				...props,
				address: props.address === null ? null : JSON.stringify(props.address),
				openingSchedule: JSON.stringify(props.openingSchedule),
				serviceSchedule: JSON.stringify(props.serviceSchedule),
			},
		)
	}
}
