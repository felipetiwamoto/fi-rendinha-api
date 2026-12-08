/**
 * Erros que viram resposta HTTP com a mensagem para o usuário, em português.
 * Qualquer outro erro vira 500 genérico (só no log). Regras de negócio do domínio usam DomainError (422).
 */
export abstract class ApplicationError extends Error {
	abstract readonly status: number
}

/** Dado de entrada inválido: formato, tamanho, campo faltando. */
export class ValidationError extends ApplicationError {
	readonly status = 400
}

export class UnauthorizedError extends ApplicationError {
	readonly status = 401

	constructor() {
		super('Sua sessão expirou. Entre novamente.')
	}
}

export class NotFoundError extends ApplicationError {
	readonly status = 404
}

/** Conflito com o que já existe: nome repetido, endereço da página já usado. */
export class ConflictError extends ApplicationError {
	readonly status = 409
}

/** Serviço de fora (SN Auth, mapa) fora do ar ou lento: vale tentar de novo. */
export class ServiceUnavailableError extends ApplicationError {
	readonly status = 503
}
