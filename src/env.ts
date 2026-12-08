const port = Number(process.env.PORT ?? 3334)
if (!Number.isInteger(port) || port <= 0) throw new Error(`Invalid PORT: ${process.env.PORT}`)

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required')
if (!process.env.SN_AUTH_URL) throw new Error('SN_AUTH_URL is required')

// com lojas e clientes em projetos separados da SN Auth, uma chave para cada; sem elas, vale a geral
const storeApiKey = process.env.SN_AUTH_STORE_API_KEY || process.env.SN_AUTH_API_KEY
const customerApiKey = process.env.SN_AUTH_CUSTOMER_API_KEY || process.env.SN_AUTH_API_KEY
if (!storeApiKey || !customerApiKey)
	throw new Error('SN_AUTH_API_KEY is required (or SN_AUTH_STORE_API_KEY and SN_AUTH_CUSTOMER_API_KEY)')

export const env = {
	DATABASE_URL: process.env.DATABASE_URL,
	HOST: process.env.HOST ?? '0.0.0.0',
	PORT: port,
	SN_AUTH_URL: process.env.SN_AUTH_URL,
	SN_AUTH_STORE_API_KEY: storeApiKey,
	SN_AUTH_CUSTOMER_API_KEY: customerApiKey,
	NOMINATIM_URL: process.env.NOMINATIM_URL ?? 'https://nominatim.openstreetmap.org',
}
