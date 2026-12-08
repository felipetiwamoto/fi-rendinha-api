import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../authenticate/usecase.js'
import { CustomerProfileUpdateInput } from './input.js'
import { CustomerProfileUpdateRepository } from './repository.js'
import { CustomerProfileUpdateUseCase } from './usecase.js'

export class CustomerProfileUpdateRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/me/profile'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: CustomerProfileUpdateUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new CustomerProfileUpdateUseCase(new CustomerProfileUpdateRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new CustomerProfileUpdateInput(body as never)
		return { status: 200, body: await this.useCase.execute(profile, input) }
	}
}
