export type AuthAccount = {
	id: string
	name: string
	email: string
}

/**
 * Login, senha e 2FA são todos da SN Auth. A API do Rendinha só pergunta se um accessToken ainda vale
 * e de quem ele é. Loja e cliente podem ser projetos diferentes da SN Auth: uma instância para cada.
 */
export abstract class AuthPort {
	/** null quando o token é inválido, expirou ou a sessão foi encerrada. */
	abstract findAccount(accessToken: string): Promise<AuthAccount | null>
}
