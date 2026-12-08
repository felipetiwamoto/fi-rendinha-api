import type { GeoPoint } from '../../domain/delivery-fee/delivery-fee.domain.js'
import type { DeliveryAddress } from '../../domain/delivery-address/delivery-address.domain.js'

export abstract class GeocodingPort {
	/** Ponto do endereço no mapa; null quando o serviço não acha o endereço. */
	abstract locate(address: DeliveryAddress): Promise<GeoPoint | null>
}
