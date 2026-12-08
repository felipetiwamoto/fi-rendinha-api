import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { AppointmentCustomerGetInput } from './input.js'
import { AppointmentCustomerGetRepository } from './repository.js'
import { AppointmentCustomerGetUseCase } from './usecase.js'

export class AppointmentCustomerGetRoute implements HttpRoute {
	readonly method = 'GET'
	readonly path = '/me/appointments/:id'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: AppointmentCustomerGetUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new AppointmentCustomerGetUseCase(new AppointmentCustomerGetRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new AppointmentCustomerGetInput(params)
		return { status: 200, body: await this.useCase.execute(profile, input) }
	}
}
