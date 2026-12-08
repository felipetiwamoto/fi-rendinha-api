import { UnauthorizedError } from '../errors.js'

/** Lê o header `Authorization: Bearer <accessToken>` emitido pela SN Auth. */
export const parseBearerToken = (authorization: unknown): string => {
	if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) throw new UnauthorizedError()

	const accessToken = authorization.slice(7).trim()
	if (!accessToken) throw new UnauthorizedError()
	return accessToken
}
