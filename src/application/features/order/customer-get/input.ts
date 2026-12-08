import { parseID } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
}

export class OrderCustomerGetInput {
	readonly id: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Pedido não encontrado.')
	}
}
