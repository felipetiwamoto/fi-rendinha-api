import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../authenticate/usecase.js'
import { CustomerProfileGetOutput } from './output.js'

/** Leitura direta do perfil autenticado, sem use case próprio. */
export class CustomerProfileGetRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/me/profile'
	private readonly authenticate: CustomerProfileAuthenticateUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
	}

	async handle({ headers }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		return { status: 200, body: new CustomerProfileGetOutput(profile) }
	}
}
