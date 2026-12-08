import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { GeocodingPort } from '../../../ports/geocoding.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../authenticate/usecase.js'
import { StoreUpdateProfileInput } from './input.js'
import { StoreUpdateProfileRepository } from './repository.js'
import { StoreUpdateProfileUseCase } from './usecase.js'

export class StoreUpdateProfileRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/profile'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: StoreUpdateProfileUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort, geocoding: GeocodingPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new StoreUpdateProfileUseCase(new StoreUpdateProfileRepository(database), geocoding)
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new StoreUpdateProfileInput(store.id, body as never)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
