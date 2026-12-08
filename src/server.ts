import { buildApp } from './app.js'
import { env } from './env.js'
import { NominatimInfra } from './infra/nominatim/nominatim.infra.js'
import { PrismaInfra } from './infra/prisma/prisma.infra.js'
import { SnAuthInfra } from './infra/sn-auth/sn-auth.infra.js'

const app = buildApp({
	database: new PrismaInfra(env.DATABASE_URL),
	storeAuth: new SnAuthInfra(env.SN_AUTH_URL, env.SN_AUTH_STORE_API_KEY),
	customerAuth: new SnAuthInfra(env.SN_AUTH_URL, env.SN_AUTH_CUSTOMER_API_KEY),
	geocoding: new NominatimInfra(env.NOMINATIM_URL),
})

try {
	await app.listen({ host: env.HOST, port: env.PORT })
} catch (error) {
	app.log.error(error)
	process.exit(1)
}
