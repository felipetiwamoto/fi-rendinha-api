/** Mesmo formato de AvailableDay no front. */
export class PublicStoreAvailableDaysOutput {
	readonly date: string
	/** Horários de início livres, "HH:MM". */
	readonly slots: string[]

	constructor(date: string, slots: string[]) {
		this.date = date
		this.slots = slots
	}
}
