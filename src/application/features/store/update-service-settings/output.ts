import type { WeeklySchedule } from '../../../../domain/schedule/schedule.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'

/** Mesmo formato de ServiceSettings no front. */
export class StoreUpdateServiceSettingsOutput {
	readonly enabled: boolean
	readonly schedule: WeeklySchedule
	readonly capacity: number
	readonly slotMinutes: number

	constructor(store: Store) {
		const settings = store.serviceSettings
		this.enabled = settings.enabled
		this.schedule = settings.schedule
		this.capacity = settings.capacity
		this.slotMinutes = settings.slotMinutes
	}
}
