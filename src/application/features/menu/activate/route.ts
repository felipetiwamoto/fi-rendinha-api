import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuActivateInput } from './input.js'
import { MenuActivateRepository } from './repository.js'
import { MenuActivateUseCase } from './usecase.js'

export class MenuActivateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/menus/:id/activate'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuActivateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuActivateUseCase(new MenuActivateRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuActivateInput(params)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
