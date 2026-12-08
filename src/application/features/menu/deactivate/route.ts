import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuDeactivateInput } from './input.js'
import { MenuDeactivateRepository } from './repository.js'
import { MenuDeactivateUseCase } from './usecase.js'

export class MenuDeactivateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/menus/:id/deactivate'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuDeactivateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuDeactivateUseCase(new MenuDeactivateRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuDeactivateInput(params)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
