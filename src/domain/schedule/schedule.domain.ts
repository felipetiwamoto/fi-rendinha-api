/** Mesma numeração do Date#getDay: 0 é domingo. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6

export type TimeInterval = {
	/** "HH:MM" */
	start: string
	/** "HH:MM". Menor ou igual ao início: o intervalo termina no dia seguinte (ex.: 22:00 às 02:00). */
	end: string
}

export type WeeklySchedule = Record<Weekday, TimeInterval[]>

export enum OpeningMode {
	/** Força a loja aberta, ignorando os horários. */
	OPEN = 'OPEN',
	/** Força a loja fechada, ignorando os horários. */
	CLOSED = 'CLOSED',
	/** Aberta ou fechada conforme os intervalos cadastrados. */
	SCHEDULE = 'SCHEDULE',
}

export type ZonedMoment = {
	/** "YYYY-MM-DD" */
	date: string
	weekday: Weekday
	/** Minutos desde a meia-noite, no fuso informado. */
	minutes: number
}

/** Período já ocupado num dia, em minutos desde a meia-noite (fuso da loja). */
export type BusyRange = {
	startMinute: number
	endMinute: number
}

/** Período ocupado com a data, para consultas de vários dias de uma vez. */
export type DatedBusyRange = BusyRange & {
	/** "YYYY-MM-DD" no fuso da loja. */
	date: string
}

export type AvailableSlotsInput = {
	schedule: WeeklySchedule
	/** "YYYY-MM-DD" no fuso da loja. */
	date: string
	durationMinutes: number
	/** De quanto em quanto tempo um horário é oferecido. */
	stepMinutes: number
	/** Quantos atendimentos a loja faz ao mesmo tempo. */
	capacity: number
	busy: BusyRange[]
	/** Minuto atual no fuso da loja quando date é hoje; horários que já passaram não são oferecidos. */
	nowMinute?: number
}

export const WEEKDAYS: Weekday[] = [0, 1, 2, 3, 4, 5, 6]

export const MINUTES_PER_DAY = 24 * 60

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/

const SHORT_WEEKDAYS: Record<string, Weekday> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }

export const createEmptySchedule = (): WeeklySchedule => {
	return { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] }
}

export const isValidTime = (value: unknown): value is string => {
	return typeof value === 'string' && TIME_PATTERN.test(value)
}

/** "08:30" → 510 */
export const timeToMinutes = (time: string): number => {
	const [hours = 0, minutes = 0] = time.split(':').map(Number)
	return hours * 60 + minutes
}

/** 510 → "08:30" */
export const minutesToTime = (totalMinutes: number): string => {
	const normalized = ((totalMinutes % MINUTES_PER_DAY) + MINUTES_PER_DAY) % MINUTES_PER_DAY
	const hours = Math.floor(normalized / 60)
	const minutes = normalized % 60
	return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
}

export const isOvernight = (interval: TimeInterval): boolean => {
	return timeToMinutes(interval.end) <= timeToMinutes(interval.start)
}

/** Data, dia da semana e minuto atuais no fuso da loja, nunca no do servidor. */
export const getZonedMoment = (timezone: string, now: Date = new Date()): ZonedMoment => {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: timezone,
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		weekday: 'short',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23',
	}).formatToParts(now)

	const findPart = (type: Intl.DateTimeFormatPartTypes): string => {
		return parts.find((part) => part.type === type)?.value ?? ''
	}

	return {
		date: `${findPart('year')}-${findPart('month')}-${findPart('day')}`,
		weekday: SHORT_WEEKDAYS[findPart('weekday')] ?? 0,
		minutes: Number(findPart('hour')) * 60 + Number(findPart('minute')),
	}
}

/** "YYYY-MM-DD" somando dias, sem depender de fuso. */
export const addDays = (date: string, days: number): string => {
	const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
	return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10)
}

/** Dia da semana de uma data "YYYY-MM-DD". */
export const getWeekdayOfDate = (date: string): Weekday => {
	const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
	return new Date(Date.UTC(year, month - 1, day)).getUTCDay() as Weekday
}

const getPreviousWeekday = (weekday: Weekday): Weekday => {
	return ((weekday + 6) % 7) as Weekday
}

/** Considera os intervalos do dia e a parte que sobrou, depois da meia-noite, dos intervalos noturnos da véspera. */
export const isWithinSchedule = (schedule: WeeklySchedule, moment: ZonedMoment): boolean => {
	const openToday = schedule[moment.weekday].some((interval) => {
		const start = timeToMinutes(interval.start)
		if (isOvernight(interval)) return moment.minutes >= start
		return moment.minutes >= start && moment.minutes < timeToMinutes(interval.end)
	})
	if (openToday) return true

	return schedule[getPreviousWeekday(moment.weekday)].some(
		(interval) => isOvernight(interval) && moment.minutes < timeToMinutes(interval.end),
	)
}

/** Faixas em minutos dentro do dia; um intervalo noturno ocupa até o fim do dia. */
const toDayRange = (interval: TimeInterval): [number, number] => {
	const start = timeToMinutes(interval.start)
	const end = isOvernight(interval) ? MINUTES_PER_DAY : timeToMinutes(interval.end)
	return [start, end]
}

/** Mensagem de erro do dia, ou null quando os intervalos estão válidos. */
export const validateDayIntervals = (intervals: TimeInterval[]): string | null => {
	if (intervals.some((interval) => interval.start === interval.end)) return 'Início e término não podem ser iguais.'

	const ranges = intervals.map(toDayRange).toSorted(([startA], [startB]) => startA - startB)
	const hasOverlap = ranges.some(([start], index) => index > 0 && start < ranges[index - 1]![1])
	if (hasOverlap) return 'Há intervalos sobrepostos no mesmo dia.'

	return null
}

const countOverlaps = (busy: BusyRange[], start: number, end: number): number => {
	return busy.filter((range) => range.startMinute < end && start < range.endMinute).length
}

/**
 * Horários de início livres para um serviço num dia.
 * Um horário só entra se o atendimento inteiro (início + duração) cabe num intervalo da agenda de serviços
 * e se, em todo esse período, a ocupação fica abaixo da capacidade da loja.
 */
export const getAvailableSlots = ({
	schedule,
	date,
	durationMinutes,
	stepMinutes,
	capacity,
	busy,
	nowMinute,
}: AvailableSlotsInput): string[] => {
	const slots: string[] = []

	for (const interval of schedule[getWeekdayOfDate(date)]) {
		const intervalStart = timeToMinutes(interval.start)
		// agendamentos de serviço não atravessam a meia-noite: um intervalo noturno vale até 23:59
		const intervalEnd = isOvernight(interval) ? MINUTES_PER_DAY : timeToMinutes(interval.end)

		for (let start = intervalStart; start + durationMinutes <= intervalEnd; start += stepMinutes) {
			if (nowMinute !== undefined && start <= nowMinute) continue
			if (countOverlaps(busy, start, start + durationMinutes) >= capacity) continue
			slots.push(minutesToTime(start))
		}
	}

	return slots
}
