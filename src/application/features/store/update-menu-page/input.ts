import { parseText } from '../../../validation/common.validation.js'

type Data = {
	title?: unknown
	description?: unknown
}

/** Título e descrição do topo da página do cardápio. */
export class StoreUpdateMenuPageInput {
	readonly title: string
	readonly description: string

	constructor(data: Data) {
		this.title = parseText(data?.title, { min: 2, max: 60, message: 'Informe o título (até 60 caracteres).' })
		this.description = parseText(data?.description ?? '', { min: 0, max: 300, message: 'Use até 300 caracteres.' })
	}
}
