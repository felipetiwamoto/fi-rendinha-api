import type { Service } from '../../../../domain/service/service.domain.js'

/** Mesmo formato de Service no front. */
export class PublicStoreListServicesOutput {
	readonly id: string
	readonly name: string
	readonly description: string
	readonly priceCents: number
	readonly durationMinutes: number
	readonly active: boolean

	constructor(service: Service) {
		this.id = service.id
		this.name = service.name
		this.description = service.description
		this.priceCents = service.priceCents
		this.durationMinutes = service.durationMinutes
		this.active = service.active
	}
}
