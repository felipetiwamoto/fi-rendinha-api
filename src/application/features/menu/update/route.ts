import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuUpdateInput } from './input.js'
import { MenuUpdateRepository } from './repository.js'
import { MenuUpdateUseCase } from './usecase.js'

export class MenuUpdateRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/menus/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuUpdateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuUpdateUseCase(new MenuUpdateRepository(database))
	}

	async handle({ headers, params, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuUpdateInput({ ...(body as object), id: params.id })
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
