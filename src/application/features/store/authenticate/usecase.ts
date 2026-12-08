import { Store } from '../../../../domain/store/store.domain.js'
import type { AuthPort } from '../../../ports/auth.port.js'
import { UnauthorizedError } from '../../../errors.js'
import { parseBearerToken } from '../../../validation/auth.validation.js'
import type { StoreAuthenticateRepository } from './repository.js'

/**
 * Usado por todas as rotas do painel: troca o accessToken da SN Auth pela loja do dono.
 * A loja vem sempre do token, nunca de um id enviado pelo navegador.
 * No primeiro acesso a loja ainda não existe: nasce aqui, com valores padrão.
 */
export class StoreAuthenticateUseCase {
	constructor(
		private readonly repository: StoreAuthenticateRepository,
		private readonly auth: AuthPort,
	) {}

	async execute(authorization: unknown): Promise<Store> {
		const account = await this.auth.findAccount(parseBearerToken(authorization))
		if (!account) throw new UnauthorizedError()

		const existing = await this.repository.findByAuthUserID(account.id)
		if (existing) return existing

		await this.repository.createIgnoringDuplicate(Store.createDefault(account.id, account.name))
		const created = await this.repository.findByAuthUserID(account.id)
		if (!created) throw new Error(`Store was not created for auth user ${account.id}`)
		return created
	}
}
