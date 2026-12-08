import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { AppointmentStoreListInput } from './input.js'
import { AppointmentStoreListRepository } from './repository.js'
import { AppointmentStoreListUseCase } from './usecase.js'

export class AppointmentStoreListRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/my-store/appointments'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: AppointmentStoreListUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new AppointmentStoreListUseCase(new AppointmentStoreListRepository(database))
	}

	async handle({ headers, query }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new AppointmentStoreListInput(query)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
