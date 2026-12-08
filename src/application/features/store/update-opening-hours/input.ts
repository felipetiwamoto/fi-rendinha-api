import { OpeningMode, type WeeklySchedule } from '../../../../domain/schedule/schedule.domain.js'
import { parseOption } from '../../../validation/common.validation.js'
import { parseWeeklySchedule } from '../../../validation/schedule.validation.js'

type Data = {
	mode?: unknown
	schedule?: unknown
}

export class StoreUpdateOpeningHoursInput {
	readonly mode: OpeningMode
	readonly schedule: WeeklySchedule

	constructor(data: Data) {
		this.mode = parseOption(data?.mode, Object.values(OpeningMode), 'Escolha como a loja abre.')
		this.schedule = parseWeeklySchedule(data?.schedule)
	}
}
