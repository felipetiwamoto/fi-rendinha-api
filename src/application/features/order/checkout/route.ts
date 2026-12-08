import type { AuthPort } from '../../../ports/auth.port.js'
import type { DatabasePort } from '../../../ports/database.port.js'
import type { GeocodingPort } from '../../../ports/geocoding.port.js'
import type { HttpRequest, HttpResponse, HttpRoute } from '../../../ports/http.port.js'
import { CustomerProfileAuthenticateRepository } from '../../customer-profile/authenticate/repository.js'
import { CustomerProfileAuthenticateUseCase } from '../../customer-profile/authenticate/usecase.js'
import { OrderCheckoutInput } from './input.js'
import { OrderCheckoutRepository } from './repository.js'
import { OrderCheckoutUseCase } from './usecase.js'

export class OrderCheckoutRoute implements HttpRoute {
	readonly method = 'POST'
	readonly path = '/me/orders'
	private readonly authenticate: CustomerProfileAuthenticateUseCase
	private readonly useCase: OrderCheckoutUseCase

	constructor(database: DatabasePort, customerAuth: AuthPort, geocoding: GeocodingPort) {
		this.authenticate = new CustomerProfileAuthenticateUseCase(
			new CustomerProfileAuthenticateRepository(database),
			customerAuth,
		)
		this.useCase = new OrderCheckoutUseCase(new OrderCheckoutRepository(database), geocoding)
	}

	async handle({ headers, body }: HttpRequest): Promise<HttpResponse> {
		const profile = await this.authenticate.execute(headers.authorization)
		const input = new OrderCheckoutInput(body as never)
		return { status: 201, body: await this.useCase.execute(profile, input) }
	}
}
