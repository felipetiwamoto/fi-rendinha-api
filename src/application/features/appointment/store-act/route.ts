import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { AppointmentStoreActInput } from './input.js'
import { AppointmentStoreActRepository } from './repository.js'
import { AppointmentStoreActUseCase } from './usecase.js'

export class AppointmentStoreActRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/appointments/:id/actions'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: AppointmentStoreActUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new AppointmentStoreActUseCase(new AppointmentStoreActRepository(database))
	}

	async handle({ headers, params, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new AppointmentStoreActInput({ ...(body as object), id: params.id })
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
