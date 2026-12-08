import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { ServiceCreateInput } from './input.js'
import { ServiceCreateRepository } from './repository.js'
import { ServiceCreateUseCase } from './usecase.js'

export class ServiceCreateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/services'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: ServiceCreateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new ServiceCreateUseCase(new ServiceCreateRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new ServiceCreateInput(body as never)
		return { status: 201, body: await this.useCase.execute(store, input) }
	}
}
