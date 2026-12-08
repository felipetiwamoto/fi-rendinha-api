import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../authenticate/usecase.js'
import { StoreUpdateOpeningHoursInput } from './input.js'
import { StoreUpdateOpeningHoursRepository } from './repository.js'
import { StoreUpdateOpeningHoursUseCase } from './usecase.js'

export class StoreUpdateOpeningHoursRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/opening-hours'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: StoreUpdateOpeningHoursUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new StoreUpdateOpeningHoursUseCase(new StoreUpdateOpeningHoursRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new StoreUpdateOpeningHoursInput(body as never)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
