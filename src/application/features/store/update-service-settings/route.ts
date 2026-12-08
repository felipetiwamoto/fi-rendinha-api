import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../authenticate/usecase.js'
import { StoreUpdateServiceSettingsInput } from './input.js'
import { StoreUpdateServiceSettingsRepository } from './repository.js'
import { StoreUpdateServiceSettingsUseCase } from './usecase.js'

export class StoreUpdateServiceSettingsRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/service-settings'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: StoreUpdateServiceSettingsUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new StoreUpdateServiceSettingsUseCase(new StoreUpdateServiceSettingsRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new StoreUpdateServiceSettingsInput(body as never)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
