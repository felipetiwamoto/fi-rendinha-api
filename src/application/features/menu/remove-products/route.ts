import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuRemoveProductsInput } from './input.js'
import { MenuRemoveProductsRepository } from './repository.js'
import { MenuRemoveProductsUseCase } from './usecase.js'

export class MenuRemoveProductsRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/menus/:id/products/remove'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuRemoveProductsUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuRemoveProductsUseCase(new MenuRemoveProductsRepository(database))
	}

	async handle({ headers, params, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuRemoveProductsInput({ ...(body as object), id: params.id })
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
