import type { DeliveryQuote } from '../../../../domain/delivery-fee/delivery-fee.domain.js'

/** Mesmo formato de DeliveryQuote no front. */
export class PublicStoreQuoteDeliveryOutput {
	readonly distanceKm: number
	readonly feeCents: number

	constructor(quote: DeliveryQuote) {
		this.distanceKm = quote.distanceKm
		this.feeCents = quote.feeCents
	}
}
