import { OrderCustomerGetRepository } from '../customer-get/repository.js'

/** Busca por id com itens e histórico; quem pode ver é decidido no caso de uso. */
export class OrderStoreGetRepository extends OrderCustomerGetRepository {}
