import type { WeeklySchedule } from '../../../../domain/schedule/schedule.domain.js'
import { parseBoolean, parseInteger, parseOption } from '../../../validation/common.validation.js'
import { parseWeeklySchedule } from '../../../validation/schedule.validation.js'

type Data = {
	enabled?: unknown
	schedule?: unknown
	capacity?: unknown
	slotMinutes?: unknown
}

/** Intervalos oferecidos na agenda: os mesmos do select do painel. */
const SLOT_OPTIONS = ['15', '30', '60'] as const

export class StoreUpdateServiceSettingsInput {
	readonly enabled: boolean
	readonly schedule: WeeklySchedule
	readonly capacity: number
	readonly slotMinutes: number

	constructor(data: Data) {
		this.enabled = parseBoolean(data?.enabled, 'Informe se a loja atende com hora marcada.')
		this.schedule = parseWeeklySchedule(data?.schedule)
		this.capacity = parseInteger(data?.capacity, {
			min: 1,
			max: 50,
			message: 'Atendimentos ao mesmo tempo: de 1 a 50.',
		})
		this.slotMinutes = Number(parseOption(String(data?.slotMinutes), SLOT_OPTIONS, 'Escolha 15, 30 ou 60 minutos.'))
	}
}
