import type { Interface } from 'node:readline/promises'
import type { SnAuthAccount, SnAuthConfig, SnAuthCredentials, SnAuthTokenPair } from './types.js'

const REQUEST_TIMEOUT_MS = 15_000

class SnAuthRequestError extends Error {
	constructor(
		readonly status: number,
		body: string,
	) {
		super(`SN Auth respondeu ${status}: ${body || 'sem detalhes'}`)
	}
}

/**
 * Cria (ou acha) a conta de loja na SN Auth e devolve o id dela.
 * Com o código por e-mail ligado, pergunta o código no terminal: o seed não lê caixa de e-mail.
 */
export class SnAuthSeedClient {
	constructor(
		private readonly config: SnAuthConfig,
		private readonly terminal: Interface,
	) {}

	async findOrCreateAccount(credentials: SnAuthCredentials): Promise<string> {
		try {
			return await this.register(credentials)
		} catch (error) {
			if (!(error instanceof SnAuthRequestError)) throw error
			if (error.status >= 500) throw error
			console.log(`  Cadastro recusado (${error.message}). Tentando entrar na conta existente.`)
		}

		return this.login(credentials)
	}

	private async register(credentials: SnAuthCredentials): Promise<string> {
		const token = await this.askCode(credentials.email, 'REGISTER')
		const account = await this.post<SnAuthAccount>('/customers/register', { ...credentials, token })
		console.log('  Conta criada.')
		return account.id
	}

	private async login({ email, password }: SnAuthCredentials): Promise<string> {
		const token = await this.askCode(email, 'LOGIN')
		const tokens = await this.post<SnAuthTokenPair>('/customers/login', { email, password, token })
		const account = await this.send<SnAuthAccount>('/customers/me', {
			headers: { authorization: `Bearer ${tokens.accessToken}` },
		})
		console.log('  Login feito.')
		return account.id
	}

	/** Sem código por e-mail no projeto, não pergunta nada. */
	private async askCode(email: string, tokenContext: string): Promise<string | undefined> {
		if (!this.config.twoFactor) return undefined

		await this.post('/customers/2fa/init', { email, tokenContext })
		const token = (await this.terminal.question(`  Código enviado para ${email}: `)).trim()
		await this.post('/customers/2fa/verify', { email, tokenContext, token })
		return token
	}

	private post<T>(path: string, body: unknown): Promise<T> {
		return this.send<T>(path, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify(body),
		})
	}

	private async send<T>(path: string, init: RequestInit): Promise<T> {
		const response = await fetch(new URL(path, this.config.baseUrl), {
			...init,
			headers: { ...init.headers, 'x-api-key': this.config.apiKey },
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
		})
		if (!response.ok) throw new SnAuthRequestError(response.status, await response.text())

		return (await response.json()) as T
	}
}
