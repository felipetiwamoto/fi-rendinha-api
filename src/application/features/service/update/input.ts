import type { ServiceDetails } from '../../../../domain/service/service.domain.js'
import { parseID, parseBoolean, parseCents, parseInteger, parseText } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	name?: unknown
	description?: unknown
	priceCents?: unknown
	durationMinutes?: unknown
	active?: unknown
}

/** Duração em passos de 5 minutos, até 8 horas. */
const MAX_DURATION_MINUTES = 480

export class ServiceUpdateInput implements ServiceDetails {
	readonly id: string
	readonly name: string
	readonly description: string
	readonly priceCents: number
	readonly durationMinutes: number
	readonly active: boolean

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Serviço não encontrado.')
		const durationMinutes = parseInteger(data?.durationMinutes, {
			min: 5,
			max: MAX_DURATION_MINUTES,
			message: 'A duração vai de 5 minutos a 8 horas.',
		})

		this.name = parseText(data?.name, {
			min: 2,
			max: 80,
			message: 'O nome do serviço precisa ter de 2 a 80 letras.',
		})
		this.description = parseText(data?.description ?? '', {
			min: 0,
			max: 500,
			message: 'A descrição pode ter até 500 letras.',
		})
		this.priceCents = parseCents(data?.priceCents, 'Informe um preço válido.')
		this.durationMinutes = Math.round(durationMinutes / 5) * 5
		this.active = parseBoolean(data?.active ?? true, 'Informe se o serviço está disponível.')
	}
}
