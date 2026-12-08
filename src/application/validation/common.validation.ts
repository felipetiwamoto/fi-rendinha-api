import { ValidationError } from '../errors.js'

export type TextRule = {
	min: number
	max: number
	/** Mensagem para o usuário quando o texto não passa. */
	message: string
}

export type IntegerRule = {
	min: number
	max: number
	message: string
}

const ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const MAX_IDS_PER_REQUEST = 500
/** R$ 100.000,00: acima disso é engano de digitação. */
const MAX_CENTS = 10_000_000

/** Texto sem espaços nas pontas, dentro do tamanho. */
export const parseText = (value: unknown, rule: TextRule): string => {
	if (typeof value !== 'string') throw new ValidationError(rule.message)

	const text = value.trim()
	if (text.length < rule.min || text.length > rule.max) throw new ValidationError(rule.message)
	return text
}

export const parseInteger = (value: unknown, rule: IntegerRule): number => {
	if (typeof value !== 'number' || !Number.isInteger(value)) throw new ValidationError(rule.message)
	if (value < rule.min || value > rule.max) throw new ValidationError(rule.message)
	return value
}

/** Valor em centavos: inteiro, sem negativo. */
export const parseCents = (value: unknown, message: string): number => {
	return parseInteger(value, { min: 0, max: MAX_CENTS, message })
}

export const parseBoolean = (value: unknown, message: string): boolean => {
	if (typeof value !== 'boolean') throw new ValidationError(message)
	return value
}

/** Id gerado pela API (uuid). */
export const parseID = (value: unknown, message: string): string => {
	if (typeof value !== 'string' || !ID_PATTERN.test(value)) throw new ValidationError(message)
	return value.toLowerCase()
}

/** Lista de ids sem repetição. */
export const parseIDList = (value: unknown, message: string): string[] => {
	if (!Array.isArray(value) || value.length > MAX_IDS_PER_REQUEST) throw new ValidationError(message)
	return [...new Set(value.map((item) => parseID(item, message)))]
}

/** Página da listagem: começa em 1. */
export const parsePage = (value: unknown): number => {
	const page = Number(value ?? 1)
	if (!Number.isInteger(page) || page < 1) throw new ValidationError('Página inválida.')
	return page
}

/** Um valor de uma lista fechada (enum). */
export const parseOption = <TOption extends string>(
	value: unknown,
	options: readonly TOption[],
	message: string,
): TOption => {
	if (typeof value !== 'string' || !options.includes(value as TOption)) throw new ValidationError(message)
	return value as TOption
}
