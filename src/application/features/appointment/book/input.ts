import { parseID, parseText } from '../../../validation/common.validation.js'
import { parsePhone } from '../../../validation/contact.validation.js'
import { parseDate, parseTime } from '../../../validation/schedule.validation.js'

type Data = {
	storeSlug?: unknown
	serviceId?: unknown
	date?: unknown
	startTime?: unknown
	customerPhone?: unknown
}

export class AppointmentBookInput {
	readonly storeSlug: string
	readonly serviceID: string
	readonly date: string
	readonly startTime: string
	readonly customerPhone: string

	constructor(data: Data) {
		this.storeSlug = parseText(data?.storeSlug, { min: 1, max: 60, message: 'Não encontramos esta loja.' })
		this.serviceID = parseID(data?.serviceId, 'Serviço não encontrado.')
		this.date = parseDate(data?.date)
		this.startTime = parseTime(data?.startTime)
		this.customerPhone = parsePhone(data?.customerPhone)
	}
}
