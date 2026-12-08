import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuCreateInput } from './input.js'
import { MenuCreateRepository } from './repository.js'
import { MenuCreateUseCase } from './usecase.js'

export class MenuCreateRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/my-store/menus'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuCreateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuCreateUseCase(new MenuCreateRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuCreateInput(body as never)
		return { status: 201, body: await this.useCase.execute(store, input) }
	}
}
