import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../authenticate/usecase.js'
import { StoreUpdateFulfillmentSettingsInput } from './input.js'
import { StoreUpdateFulfillmentSettingsRepository } from './repository.js'
import { StoreUpdateFulfillmentSettingsUseCase } from './usecase.js'

export class StoreUpdateFulfillmentSettingsRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/fulfillment-settings'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: StoreUpdateFulfillmentSettingsUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new StoreUpdateFulfillmentSettingsUseCase(new StoreUpdateFulfillmentSettingsRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new StoreUpdateFulfillmentSettingsInput(body as never)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
