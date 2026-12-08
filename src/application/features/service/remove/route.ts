import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { ServiceRemoveInput } from './input.js'
import { ServiceRemoveRepository } from './repository.js'
import { ServiceRemoveUseCase } from './usecase.js'

export class ServiceRemoveRoute implements HttpRoute {
	readonly method = 'DELETE'
	readonly path = '/my-store/services/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: ServiceRemoveUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new ServiceRemoveUseCase(new ServiceRemoveRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		await this.useCase.execute(store, new ServiceRemoveInput(params))
		return { status: 204, body: null }
	}
}
