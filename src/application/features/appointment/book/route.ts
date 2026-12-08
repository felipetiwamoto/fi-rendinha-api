import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { AppointmentBookInput } from './input.js'
import { AppointmentBookRepository } from './repository.js'
import { AppointmentBookUseCase } from './usecase.js'

export class AppointmentBookRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/me/appointments'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: AppointmentBookUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new AppointmentBookUseCase(new AppointmentBookRepository(database))
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new AppointmentBookInput(body as never)
		return { status: 201, body: await this.useCase.execute(profile, input) }
	}
}
