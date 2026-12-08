import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { AppointmentCustomerCancelInput } from './input.js'
import { AppointmentCustomerCancelRepository } from './repository.js'
import { AppointmentCustomerCancelUseCase } from './usecase.js'

export class AppointmentCustomerCancelRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/me/appointments/:id/cancel'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: AppointmentCustomerCancelUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new AppointmentCustomerCancelUseCase(new AppointmentCustomerCancelRepository(database))
	}

	async handle({ headers, params }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new AppointmentCustomerCancelInput(params)
		return { status: 200, body: await this.useCase.execute(profile, input) }
	}
}
