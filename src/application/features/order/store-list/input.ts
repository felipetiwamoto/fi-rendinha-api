import { parsePage } from '../../../validation/common.validation.js'

type Data = {
	page?: unknown
}

export class OrderStoreListInput {
	readonly page: number

	constructor(data: Data) {
		this.page = parsePage(data?.page)
	}
}
