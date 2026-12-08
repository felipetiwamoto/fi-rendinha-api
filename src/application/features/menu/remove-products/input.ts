import { parseID, parseIDList } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	productIds?: unknown
}

export class MenuRemoveProductsInput {
	readonly id: string
	readonly productIDs: string[]

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Cardápio não encontrado.')
		this.productIDs = parseIDList(data?.productIds, 'Escolha os produtos.')
	}
}
