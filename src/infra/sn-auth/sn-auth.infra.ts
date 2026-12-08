import { ServiceUnavailableError } from '../../application/errors.js'
import { AuthPort, type AuthAccount } from '../../application/ports/auth.port.js'

type CachedAccount = {
	account: AuthAccount
	expiresAt: number
}

/** Quanto tempo a resposta da SN Auth vale sem perguntar de novo: evita uma ida à SN Auth por requisição. */
const CACHE_TTL_MS = 30_000
const MAX_CACHED_TOKENS = 5_000
const REQUEST_TIMEOUT_MS = 5_000

/** Pergunta à SN Auth de quem é o accessToken (GET /customers/me com a chave do projeto). */
export class SnAuthInfra extends AuthPort {
	private readonly cache = new Map<string, CachedAccount>()

	constructor(
		private readonly baseUrl: string,
		private readonly apiKey: string,
	) {
		super()
	}

	async findAccount(accessToken: string): Promise<AuthAccount | null> {
		const cached = this.cache.get(accessToken)
		if (cached && cached.expiresAt > Date.now()) return cached.account

		const response = await this.request(accessToken)
		if (response.status === 401) return null
		if (!response.ok) throw new ServiceUnavailableError('Não conseguimos confirmar seu login agora. Tente de novo.')

		const body = (await response.json()) as Partial<AuthAccount>
		if (typeof body.id !== 'string') throw new ServiceUnavailableError('Resposta inesperada do serviço de login.')

		const account: AuthAccount = { id: body.id, name: body.name ?? '', email: body.email ?? '' }
		this.remember(accessToken, account)
		return account
	}

	private async request(accessToken: string): Promise<Response> {
		try {
			return await fetch(new URL('/customers/me', this.baseUrl), {
				headers: { 'x-api-key': this.apiKey, authorization: `Bearer ${accessToken}` },
				signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
			})
		} catch {
			throw new ServiceUnavailableError('Não conseguimos confirmar seu login agora. Tente de novo.')
		}
	}

	private remember(accessToken: string, account: AuthAccount): void {
		// shortcut: ao lotar, limpa tudo em vez de um LRU; o custo é só refazer algumas consultas
		if (this.cache.size >= MAX_CACHED_TOKENS) this.cache.clear()
		this.cache.set(accessToken, { account, expiresAt: Date.now() + CACHE_TTL_MS })
	}
}
