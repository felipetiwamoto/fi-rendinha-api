import rateLimit from '@fastify/rate-limit'
import Fastify, { type FastifyError, type FastifyInstance } from 'fastify'
import { AppointmentBookRoute } from './application/features/appointment/book/route.js'
import { AppointmentCustomerCancelRoute } from './application/features/appointment/customer-cancel/route.js'
import { AppointmentCustomerGetRoute } from './application/features/appointment/customer-get/route.js'
import { AppointmentCustomerListRoute } from './application/features/appointment/customer-list/route.js'
import { AppointmentStoreActRoute } from './application/features/appointment/store-act/route.js'
import { AppointmentStoreListRoute } from './application/features/appointment/store-list/route.js'
import { CategoryCreateRoute } from './application/features/category/create/route.js'
import { CategoryListRoute } from './application/features/category/list/route.js'
import { CategoryRemoveRoute } from './application/features/category/remove/route.js'
import { CategoryUpdateRoute } from './application/features/category/update/route.js'
import { CustomerProfileGetRoute } from './application/features/customer-profile/get/route.js'
import { CustomerProfileUpdateRoute } from './application/features/customer-profile/update/route.js'
import { MenuActivateRoute } from './application/features/menu/activate/route.js'
import { MenuAddProductsRoute } from './application/features/menu/add-products/route.js'
import { MenuCreateRoute } from './application/features/menu/create/route.js'
import { MenuDeactivateRoute } from './application/features/menu/deactivate/route.js'
import { MenuGetRoute } from './application/features/menu/get/route.js'
import { MenuListRoute } from './application/features/menu/list/route.js'
import { MenuRemoveProductsRoute } from './application/features/menu/remove-products/route.js'
import { MenuRemoveRoute } from './application/features/menu/remove/route.js'
import { MenuUpdateRoute } from './application/features/menu/update/route.js'
import { OrderCheckoutRoute } from './application/features/order/checkout/route.js'
import { OrderCustomerCancelRoute } from './application/features/order/customer-cancel/route.js'
import { OrderCustomerGetRoute } from './application/features/order/customer-get/route.js'
import { OrderCustomerListRoute } from './application/features/order/customer-list/route.js'
import { OrderStoreActRoute } from './application/features/order/store-act/route.js'
import { OrderStoreGetRoute } from './application/features/order/store-get/route.js'
import { OrderStoreListRoute } from './application/features/order/store-list/route.js'
import { ProductCreateRoute } from './application/features/product/create/route.js'
import { ProductListRoute } from './application/features/product/list/route.js'
import { ProductRemoveRoute } from './application/features/product/remove/route.js'
import { ProductUpdateRoute } from './application/features/product/update/route.js'
import { PublicStoreAvailableDaysRoute } from './application/features/public-store/available-days/route.js'
import { PublicStoreGetRoute } from './application/features/public-store/get/route.js'
import { PublicStoreListServicesRoute } from './application/features/public-store/list-services/route.js'
import { PublicStoreQuoteDeliveryRoute } from './application/features/public-store/quote-delivery/route.js'
import { PublicStoreSearchRoute } from './application/features/public-store/search/route.js'
import { ServiceCreateRoute } from './application/features/service/create/route.js'
import { ServiceListRoute } from './application/features/service/list/route.js'
import { ServiceRemoveRoute } from './application/features/service/remove/route.js'
import { ServiceUpdateRoute } from './application/features/service/update/route.js'
import { StoreGetFulfillmentSettingsRoute } from './application/features/store/get-fulfillment-settings/route.js'
import { StoreGetOpeningHoursRoute } from './application/features/store/get-opening-hours/route.js'
import { StoreGetProfileRoute } from './application/features/store/get-profile/route.js'
import { StoreGetServiceSettingsRoute } from './application/features/store/get-service-settings/route.js'
import { StoreUpdateFulfillmentSettingsRoute } from './application/features/store/update-fulfillment-settings/route.js'
import { StoreUpdateMenuPageRoute } from './application/features/store/update-menu-page/route.js'
import { StoreUpdateOpeningHoursRoute } from './application/features/store/update-opening-hours/route.js'
import { StoreUpdateProfileRoute } from './application/features/store/update-profile/route.js'
import { StoreUpdateServiceSettingsRoute } from './application/features/store/update-service-settings/route.js'
import { StoreUpdateServicesPageRoute } from './application/features/store/update-services-page/route.js'
import { TagCreateRoute } from './application/features/tag/create/route.js'
import { TagListRoute } from './application/features/tag/list/route.js'
import { TagRemoveRoute } from './application/features/tag/remove/route.js'
import { TagUpdateRoute } from './application/features/tag/update/route.js'
import { ApplicationError } from './application/errors.js'
import type { AuthPort } from './application/ports/auth.port.js'
import type { DatabasePort } from './application/ports/database.port.js'
import type { GeocodingPort } from './application/ports/geocoding.port.js'
import { DomainError } from './domain/domain.error.js'
import { FastifyInfra } from './infra/fastify/fastify.infra.js'

type Dependencies = {
	database: DatabasePort
	/** SN Auth do projeto das contas de loja. */
	storeAuth: AuthPort
	/** SN Auth do projeto das contas de cliente (pode ser o mesmo da loja). */
	customerAuth: AuthPort
	geocoding: GeocodingPort
}

/** Regra de negócio quebrada (DomainError): a mensagem já vem pronta para o usuário. */
const DOMAIN_ERROR_STATUS = 422

export function buildApp({ database, storeAuth, customerAuth, geocoding }: Dependencies): FastifyInstance {
	// confia só no proxy imediato (Caddy): o IP real do cliente vale para o rate limit
	const app = Fastify({ logger: process.env.NODE_ENV !== 'test', trustProxy: (_address, hop) => hop === 0 })

	// erros da aplicação e do domínio têm mensagem para o usuário; 4xx do Fastify passam; o resto vira 500
	app.setErrorHandler((error: FastifyError, request, reply) => {
		if (error instanceof ApplicationError) return reply.status(error.status).send({ error: error.message })
		if (error instanceof DomainError) return reply.status(DOMAIN_ERROR_STATUS).send({ error: error.message })
		if (error.statusCode && error.statusCode < 500)
			return reply.status(error.statusCode).send({ error: error.message })

		request.log.error(error)
		return reply.status(500).send({ error: 'Algo deu errado do nosso lado. Tente de novo em instantes.' })
	})

	app.get('/health', async () => ({ status: 'ok' }))

	// limite padrão por IP; checkout, reserva e cotação têm limites menores (FastifyInfra)
	app.register(rateLimit, { max: 120, timeWindow: '1 minute' })
	app.register(async (scope) => {
		const http = new FastifyInfra(scope)

		// Página pública: sem login.
		http.route(new PublicStoreAvailableDaysRoute(database))
		http.route(new PublicStoreGetRoute(database))
		http.route(new PublicStoreListServicesRoute(database))
		http.route(new PublicStoreQuoteDeliveryRoute(database, geocoding))
		http.route(new PublicStoreSearchRoute(database))

		// Painel: dados da loja.
		http.route(new StoreGetFulfillmentSettingsRoute(database, storeAuth))
		http.route(new StoreGetOpeningHoursRoute(database, storeAuth))
		http.route(new StoreGetProfileRoute(database, storeAuth))
		http.route(new StoreGetServiceSettingsRoute(database, storeAuth))
		http.route(new StoreUpdateFulfillmentSettingsRoute(database, storeAuth))
		http.route(new StoreUpdateMenuPageRoute(database, storeAuth))
		http.route(new StoreUpdateOpeningHoursRoute(database, storeAuth))
		http.route(new StoreUpdateProfileRoute(database, storeAuth, geocoding))
		http.route(new StoreUpdateServiceSettingsRoute(database, storeAuth))
		http.route(new StoreUpdateServicesPageRoute(database, storeAuth))

		// Painel: catálogo.
		http.route(new CategoryCreateRoute(database, storeAuth))
		http.route(new CategoryListRoute(database, storeAuth))
		http.route(new CategoryRemoveRoute(database, storeAuth))
		http.route(new CategoryUpdateRoute(database, storeAuth))
		http.route(new TagCreateRoute(database, storeAuth))
		http.route(new TagListRoute(database, storeAuth))
		http.route(new TagRemoveRoute(database, storeAuth))
		http.route(new TagUpdateRoute(database, storeAuth))
		http.route(new ProductCreateRoute(database, storeAuth))
		http.route(new ProductListRoute(database, storeAuth))
		http.route(new ProductRemoveRoute(database, storeAuth))
		http.route(new ProductUpdateRoute(database, storeAuth))
		http.route(new MenuActivateRoute(database, storeAuth))
		http.route(new MenuAddProductsRoute(database, storeAuth))
		http.route(new MenuCreateRoute(database, storeAuth))
		http.route(new MenuDeactivateRoute(database, storeAuth))
		http.route(new MenuGetRoute(database, storeAuth))
		http.route(new MenuListRoute(database, storeAuth))
		http.route(new MenuRemoveProductsRoute(database, storeAuth))
		http.route(new MenuRemoveRoute(database, storeAuth))
		http.route(new MenuUpdateRoute(database, storeAuth))
		http.route(new ServiceCreateRoute(database, storeAuth))
		http.route(new ServiceListRoute(database, storeAuth))
		http.route(new ServiceRemoveRoute(database, storeAuth))
		http.route(new ServiceUpdateRoute(database, storeAuth))

		// Pedidos: painel (/my-store) e cliente (/me).
		http.route(new OrderCheckoutRoute(database, customerAuth, geocoding))
		http.route(new OrderCustomerCancelRoute(database, customerAuth))
		http.route(new OrderCustomerGetRoute(database, customerAuth))
		http.route(new OrderCustomerListRoute(database, customerAuth))
		http.route(new OrderStoreActRoute(database, storeAuth))
		http.route(new OrderStoreGetRoute(database, storeAuth))
		http.route(new OrderStoreListRoute(database, storeAuth))

		// Agendamentos: painel (/my-store) e cliente (/me).
		http.route(new AppointmentBookRoute(database, customerAuth))
		http.route(new AppointmentCustomerCancelRoute(database, customerAuth))
		http.route(new AppointmentCustomerGetRoute(database, customerAuth))
		http.route(new AppointmentCustomerListRoute(database, customerAuth))
		http.route(new AppointmentStoreActRoute(database, storeAuth))
		http.route(new AppointmentStoreListRoute(database, storeAuth))

		// Cliente: perfil.
		http.route(new CustomerProfileGetRoute(database, customerAuth))
		http.route(new CustomerProfileUpdateRoute(database, customerAuth))
	})

	return app
}
