import { describe, expect, it } from 'vitest'
import {
	createEmptySchedule,
	getAvailableSlots,
	getZonedMoment,
	isWithinSchedule,
	validateDayIntervals,
	type WeeklySchedule,
} from './schedule.domain.js'

/** Segunda-feira, 2026-12-07. */
const MONDAY = '2026-12-07'

const scheduleWith = (weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6, start: string, end: string): WeeklySchedule => {
	const schedule = createEmptySchedule()
	schedule[weekday] = [{ start, end }]
	return schedule
}

describe('isWithinSchedule', () => {
	it('intervalo que atravessa a meia-noite vale também na madrugada do dia seguinte', () => {
		const schedule = scheduleWith(5, '18:00', '02:00')

		expect(isWithinSchedule(schedule, { date: '2026-12-11', weekday: 5, minutes: 23 * 60 })).toBe(true)
		expect(isWithinSchedule(schedule, { date: '2026-12-12', weekday: 6, minutes: 60 })).toBe(true)
		expect(isWithinSchedule(schedule, { date: '2026-12-12', weekday: 6, minutes: 3 * 60 })).toBe(false)
	})
})

describe('getZonedMoment', () => {
	it('usa o fuso da loja, não o do servidor', () => {
		const moment = getZonedMoment('America/Sao_Paulo', new Date('2026-12-08T02:30:00Z'))

		expect(moment).toEqual({ date: '2026-12-07', weekday: 1, minutes: 23 * 60 + 30 })
	})
})

describe('validateDayIntervals', () => {
	it('recusa intervalos sobrepostos', () => {
		const result = validateDayIntervals([
			{ start: '08:00', end: '12:00' },
			{ start: '11:00', end: '14:00' },
		])

		expect(result).toBe('Há intervalos sobrepostos no mesmo dia.')
	})
})

describe('getAvailableSlots', () => {
	const base = {
		schedule: scheduleWith(1, '09:00', '11:00'),
		date: MONDAY,
		durationMinutes: 60,
		stepMinutes: 30,
		capacity: 1,
		busy: [],
	}

	it('só oferece inícios em que o atendimento inteiro cabe no intervalo', () => {
		expect(getAvailableSlots(base)).toEqual(['09:00', '09:30', '10:00'])
	})

	it('tira os horários que encostam num atendimento já marcado quando a capacidade é 1', () => {
		const slots = getAvailableSlots({ ...base, busy: [{ startMinute: 9 * 60 + 30, endMinute: 10 * 60 + 30 }] })

		expect(slots).toEqual([])
	})

	it('com capacidade 2 o mesmo horário ainda aparece', () => {
		const slots = getAvailableSlots({
			...base,
			capacity: 2,
			busy: [{ startMinute: 9 * 60, endMinute: 10 * 60 }],
		})

		expect(slots).toEqual(['09:00', '09:30', '10:00'])
	})

	it('hoje, só a partir de agora', () => {
		expect(getAvailableSlots({ ...base, nowMinute: 9 * 60 + 30 })).toEqual(['10:00'])
	})
})
