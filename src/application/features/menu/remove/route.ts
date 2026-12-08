import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../../store/authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../../store/authenticate/usecase.js'
import { MenuRemoveInput } from './input.js'
import { MenuRemoveRepository } from './repository.js'
import { MenuRemoveUseCase } from './usecase.js'

export class MenuRemoveRoute implements HttpRoute {
	readonly method = 'DELETE'
	readonly path = '/my-store/menus/:id'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: MenuRemoveUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new MenuRemoveUseCase(new MenuRemoveRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new MenuRemoveInput(params)
		await this.useCase.execute(store, input)
		return { status: 204, body: null }
	}
}
