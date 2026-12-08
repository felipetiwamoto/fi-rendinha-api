import type { MenuDetails } from '../../../../domain/menu/menu.domain.js'
import { parseID, parseText } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	name?: unknown
	description?: unknown
}

export class MenuUpdateInput implements MenuDetails {
	readonly id: string
	readonly name: string
	readonly description: string

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Cardápio não encontrado.')
		this.name = parseText(data?.name, {
			min: 2,
			max: 60,
			message: 'O nome do cardápio precisa ter de 2 a 60 letras.',
		})
		this.description = parseText(data?.description ?? '', {
			min: 0,
			max: 300,
			message: 'A descrição pode ter até 300 letras.',
		})
	}
}
