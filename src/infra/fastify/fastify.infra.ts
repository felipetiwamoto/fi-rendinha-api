import type { FastifyInstance } from 'fastify'
import { HttpPort, type HttpRoute } from '../../application/ports/http.port.js'

/** Limites por IP das rotas mais caras; as demais usam o padrão do app. */
const RATE_LIMITS = [
	// consulta o mapa (Nominatim aceita 1 requisição por segundo para o servidor todo)
	{ method: 'POST', path: /\/delivery-quote$/, max: 10, timeWindow: '1 minute' },
	// cria pedido ou agendamento
	{ method: 'POST', path: /^\/me\/(orders|appointments)$/, max: 10, timeWindow: '1 minute' },
]

export class FastifyInfra extends HttpPort {
	constructor(private readonly app: FastifyInstance) {
		super()
	}

	route(route: HttpRoute): void {
		this.app.route({
			method: route.method,
			url: route.path,
			config: {
				rateLimit: RATE_LIMITS.find((limit) => limit.method === route.method && limit.path.test(route.path)),
			},
			handler: async (request, reply) => {
				const response = await route.handle({
					body: request.body,
					headers: request.headers,
					params: request.params as Record<string, string>,
					query: request.query as Record<string, string | undefined>,
				})
				return reply.status(response.status).send(response.body)
			},
		})
	}
}
