export type HttpRequest = {
	body: unknown
	headers: Record<string, string | string[] | undefined>
	params: Record<string, string>
	query: Record<string, string | undefined>
}

export type HttpResponse = {
	status: number
	body: unknown
}

export type HttpRoute = {
	method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
	path: string
	handle(request: HttpRequest): Promise<HttpResponse>
}

export abstract class HttpPort {
	abstract route(route: HttpRoute): void
}
