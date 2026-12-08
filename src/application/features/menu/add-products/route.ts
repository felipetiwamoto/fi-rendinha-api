import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuAddProductsInput } from './input.js'
import { MenuAddProductsRepository } from './repository.js'
import { MenuAddProductsUseCase } from './usecase.js'

export class MenuAddProductsRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/menus/:id/products'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuAddProductsUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuAddProductsUseCase(new MenuAddProductsRepository(database))
	}

	async handle({ headers, params, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuAddProductsInput({ ...(body as object), id: params.id })
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
