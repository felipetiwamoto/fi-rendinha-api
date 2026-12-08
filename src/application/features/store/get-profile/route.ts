import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { StoreAuthenticateRepository } from '../authenticate/repository.js'
import { StoreAuthenticateUseCase } from '../authenticate/usecase.js'
import { StoreGetProfileOutput } from './output.js'

/** Painel: dados da loja logada. Leitura direta da loja autenticada, sem use case próprio. */
export class StoreGetProfileRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/my-store/profile'
	private readonly authenticate: StoreAuthenticateUseCase

	constructor(database: DatabasePort, storeAuth: AuthPort) {
		this.authenticate = new StoreAuthenticateUseCase(new StoreAuthenticateRepository(database), storeAuth)
	}

	async handle({ headers }: HttpRequest): Promise<HttpResponse> {
		const store = await this.authenticate.execute(headers.authorization)
		return { status: 200, body: new StoreGetProfileOutput(store) }
	}
}
