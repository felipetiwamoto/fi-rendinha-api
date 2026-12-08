import type { ProductDetails } from '../../../../domain/product/product.domain.js'
import { parseID, parseBoolean, parseCents, parseIDList, parseText } from '../../../validation/common.validation.js'

type Data = {
	id?: unknown
	name?: unknown
	description?: unknown
	priceCents?: unknown
	active?: unknown
	categoryIds?: unknown
	tagIds?: unknown
}

export class ProductUpdateInput implements ProductDetails {
	readonly id: string
	readonly name: string
	readonly description: string
	readonly priceCents: number
	readonly active: boolean
	readonly categoryIDs: string[]
	readonly tagIDs: string[]

	constructor(data: Data) {
		this.id = parseID(data?.id, 'Produto não encontrado.')
		this.name = parseText(data?.name, {
			min: 2,
			max: 80,
			message: 'O nome do produto precisa ter de 2 a 80 letras.',
		})
		this.description = parseText(data?.description ?? '', {
			min: 0,
			max: 500,
			message: 'A descrição pode ter até 500 letras.',
		})
		this.priceCents = parseCents(data?.priceCents, 'Informe um preço válido.')
		this.active = parseBoolean(data?.active ?? true, 'Informe se o produto está à venda.')
		this.categoryIDs = parseIDList(data?.categoryIds ?? [], 'Categorias inválidas.')
		this.tagIDs = parseIDList(data?.tagIds ?? [], 'Tags inválidas.')
	}
}
