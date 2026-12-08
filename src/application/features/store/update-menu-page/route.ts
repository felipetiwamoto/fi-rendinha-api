import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../authenticate/usecase.js'
import { StoreUpdateMenuPageInput } from './input.js'
import { StoreUpdateMenuPageRepository } from './repository.js'
import { StoreUpdateMenuPageUseCase } from './usecase.js'

export class StoreUpdateMenuPageRoute implements HttpRoute {
	readonly method = 'PUT'
	readonly path = '/my-store/menu-page'
	private readonly authenticate: StoreAuthenticateUseCase
	private readonly useCase: StoreUpdateMenuPageUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
		this.useCase = new StoreUpdateMenuPageUseCase(new StoreUpdateMenuPageRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		const input = new StoreUpdateMenuPageInput(body as never)
		return { status: 200, body: await this.useCase.execute(store, input) }
	}
}
