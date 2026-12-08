import { CustomerProfile } from '../../../../domain/customer-profile/customer-profile.domain.js'
import { UnauthorizedError } from '../../../errors.js'
import type { AuthPort } from '../../../ports/auth.port.js'
import { parseBearerToken } from '../../../validation/auth.validation.js'
import type { CustomerProfileAuthenticateRepository } from './repository.js'

/**
 * Usado por todas as rotas da área do cliente: troca o accessToken da SN Auth pelo perfil do Rendinha.
 * No primeiro acesso o perfil nasce com o nome do cadastro da SN Auth.
 */
export class CustomerProfileAuthenticateUseCase {
	constructor(
		private readonly repository: CustomerProfileAuthenticateRepository,
		private readonly auth: AuthPort,
	) {}

	async execute(authorization: unknown): Promise<CustomerProfile> {
		const account = await this.auth.findAccount(parseBearerToken(authorization))
		if (!account) throw new UnauthorizedError()

		const existing = await this.repository.findByAuthUserID(account.id)
		if (existing) return existing

		await this.repository.createIgnoringDuplicate(CustomerProfile.create(account.id, account.name))
		const created = await this.repository.findByAuthUserID(account.id)
		if (!created) throw new Error(`Customer profile was not created for auth user ${account.id}`)
		return created
	}
}
