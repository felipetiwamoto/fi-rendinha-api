import {
	WEEKDAYS,
	createEmptySchedule,
	isValidTime,
	validateDayIntervals,
	type TimeInterval,
	type WeeklySchedule,
} from '../../domain/schedule/schedule.domain.js'
import { ValidationError } from '../errors.js'

const MAX_INTERVALS_PER_DAY = 6

type IntervalData = {
	start?: unknown
	end?: unknown
}

const parseInterval = (value: unknown): TimeInterval => {
	const { start, end } = (value ?? {}) as IntervalData
	if (!isValidTime(start) || !isValidTime(end)) throw new ValidationError('Use horários no formato HH:MM.')
	return { start, end }
}

/** Os 7 dias (0 = domingo), cada um com intervalos válidos e sem sobreposição. */
export const parseWeeklySchedule = (value: unknown): WeeklySchedule => {
	if (typeof value !== 'object' || value === null) throw new ValidationError('Horários inválidos.')

	const data = value as Record<string, unknown>
	const schedule = createEmptySchedule()

	for (const weekday of WEEKDAYS) {
		const intervals = data[weekday] ?? []
		if (!Array.isArray(intervals) || intervals.length > MAX_INTERVALS_PER_DAY)
			throw new ValidationError('Horários inválidos.')

		schedule[weekday] = intervals.map(parseInterval)
		const dayError = validateDayIntervals(schedule[weekday])
		if (dayError) throw new ValidationError(dayError)
	}

	return schedule
}

/** Fuso IANA conhecido pelo Node, ex.: America/Sao_Paulo. */
export const parseTimezone = (value: unknown): string => {
	if (typeof value !== 'string' || !Intl.supportedValuesOf('timeZone').includes(value))
		throw new ValidationError('Escolha um fuso horário válido.')
	return value
}

/** "YYYY-MM-DD" que existe no calendário. */
export const parseDate = (value: unknown): string => {
	if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new ValidationError('Data inválida.')
	if (Number.isNaN(Date.parse(`${value}T00:00:00Z`))) throw new ValidationError('Data inválida.')
	if (new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value) throw new ValidationError('Data inválida.')
	return value
}

/** "HH:MM" */
export const parseTime = (value: unknown): string => {
	if (!isValidTime(value)) throw new ValidationError('Horário inválido.')
	return value
}
