import { describe, expect, it } from 'vitest'
import { PrismaInfra } from './prisma.infra.js'

describe('PrismaInfra.toPositional', () => {
	it('troca :nome por ? na ordem em que aparece, inclusive repetido', () => {
		const [sql, values] = PrismaInfra.toPositional('UPDATE t SET a = :a, b = :b WHERE id = :id OR a = :a', {
			id: 1,
			a: 'x',
			b: null,
			extra: 'ignorado',
		})

		expect(sql).toBe('UPDATE t SET a = ?, b = ? WHERE id = ? OR a = ?')
		expect(values).toEqual(['x', null, 1, 'x'])
	})

	it('falha quando falta um parâmetro', () => {
		expect(() => PrismaInfra.toPositional('WHERE id = :id', {})).toThrow('Missing SQL param: id')
	})
})
