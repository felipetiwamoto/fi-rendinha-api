import { ServiceUnavailableError } from '../../application/errors.js'
import { GeocodingPort } from '../../application/ports/geocoding.port.js'
import type { DeliveryAddress } from '../../domain/delivery-address/delivery-address.domain.js'
import type { GeoPoint } from '../../domain/delivery-fee/delivery-fee.domain.js'

type NominatimResult = {
	lat: string
	lon: string
}

/** O servidor público do Nominatim pede no máximo 1 requisição por segundo. */
const MIN_INTERVAL_MS = 1_100
const REQUEST_TIMEOUT_MS = 8_000
const MAX_CACHED_ADDRESSES = 2_000
/** Identifica o app, como pede a política de uso do Nominatim. */
const USER_AGENT = 'fi-rendinha-api/1.0'

/** Geocodificação pelo OpenStreetMap (Nominatim), busca estruturada no Brasil. */
export class NominatimInfra extends GeocodingPort {
	private readonly cache = new Map<string, GeoPoint | null>()
	private queue: Promise<unknown> = Promise.resolve()
	private lastRequestAt = 0

	constructor(private readonly baseUrl: string) {
		super()
	}

	async locate(address: DeliveryAddress): Promise<GeoPoint | null> {
		const key = JSON.stringify(address)
		if (this.cache.has(key)) return this.cache.get(key) ?? null

		// sem achar a rua com número, o centro do CEP já serve para estimar a distância
		const point =
			(await this.search({
				street: `${address.number} ${address.street}`,
				city: address.city,
				state: address.state,
				postalcode: address.postalCode,
			})) ?? (await this.search({ postalcode: address.postalCode, state: address.state }))

		if (this.cache.size >= MAX_CACHED_ADDRESSES) this.cache.clear()
		this.cache.set(key, point)
		return point
	}

	/** Uma requisição por vez, respeitando o intervalo mínimo. */
	private search(params: Record<string, string>): Promise<GeoPoint | null> {
		const next = this.queue.then(async () => {
			const wait = this.lastRequestAt + MIN_INTERVAL_MS - Date.now()
			if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait))
			this.lastRequestAt = Date.now()
			return this.request(params)
		})
		this.queue = next.catch(() => undefined)
		return next
	}

	private async request(params: Record<string, string>): Promise<GeoPoint | null> {
		const url = new URL('/search', this.baseUrl)
		url.search = new URLSearchParams({ ...params, country: 'Brazil', format: 'jsonv2', limit: '1' }).toString()

		let response: Response
		try {
			response = await fetch(url, {
				headers: { 'user-agent': USER_AGENT, 'accept-language': 'pt-BR' },
				signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
			})
		} catch {
			throw new ServiceUnavailableError('Não conseguimos calcular a entrega agora. Tente de novo em instantes.')
		}
		if (!response.ok)
			throw new ServiceUnavailableError('Não conseguimos calcular a entrega agora. Tente de novo em instantes.')

		const [result] = (await response.json()) as NominatimResult[]
		if (!result) return null
		return { latitude: Number(result.lat), longitude: Number(result.lon) }
	}
}
