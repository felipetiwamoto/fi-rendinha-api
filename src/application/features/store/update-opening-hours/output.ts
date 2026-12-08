import type { OpeningMode, WeeklySchedule } from '../../../../domain/schedule/schedule.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'

/** Mesmo formato de OpeningHours no front. */
export class StoreUpdateOpeningHoursOutput {
	readonly mode: OpeningMode
	readonly schedule: WeeklySchedule

	constructor(store: Store) {
		this.mode = store.openingMode
		this.schedule = store.openingSchedule
	}
}
