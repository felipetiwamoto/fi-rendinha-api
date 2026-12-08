import type { DeliveryPricing } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'

/** Mesmo formato de FulfillmentSettings no front. */
export class StoreUpdateFulfillmentSettingsOutput {
	readonly dineIn: boolean
	readonly pickup: boolean
	readonly delivery: boolean
	readonly deliveryPricing: DeliveryPricing

	constructor(store: Store) {
		const settings = store.fulfillmentSettings
		this.dineIn = settings.dineIn
		this.pickup = settings.pickup
		this.delivery = settings.delivery
		this.deliveryPricing = settings.deliveryPricing
	}
}
