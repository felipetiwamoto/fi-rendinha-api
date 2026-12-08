import type { DeliveryAddress } from '../../../../domain/delivery-address/delivery-address.domain.js'
import type { GeoPoint } from '../../../../domain/delivery-fee/delivery-fee.domain.js'
import type { Store } from '../../../../domain/store/store.domain.js'
import type { GeocodingPort } from '../../../ports/geocoding.port.js'
import type { StoreUpdateProfileInput } from './input.js'
import { StoreUpdateProfileOutput } from './output.js'
import type { StoreUpdateProfileRepository } from './repository.js'

const ADDRESS_KEYS: (keyof DeliveryAddress)[] = [
	'postalCode',
	'street',
	'number',
	'complement',
	'district',
	'city',
	'state',
]

/** Campo a campo: o MySQL guarda o JSON com as chaves em outra ordem. */
const isSameAddress = (current: DeliveryAddress | null, next: DeliveryAddress): boolean => {
	if (!current) return false

	return ADDRESS_KEYS.every((key) => current[key] === next[key])
}

export class StoreUpdateProfileUseCase {
	constructor(
		private readonly repository: StoreUpdateProfileRepository,
		private readonly geocoding: GeocodingPort,
	) {}

	async execute(store: Store, input: StoreUpdateProfileInput): Promise<StoreUpdateProfileOutput> {
		const location = await this.resolveLocation(store, input)
		store.updateProfile({ ...input, location })
		await this.repository.update(store)
		return new StoreUpdateProfileOutput(store)
	}

	/**
	 * Endereço novo: o ponto vem do endereço (o que estava no formulário era do endereço antigo).
	 * Mesmo endereço: vale o ajuste manual. Se a busca falhar, a loja fica sem ponto e o painel avisa.
	 */
	private async resolveLocation(store: Store, input: StoreUpdateProfileInput): Promise<GeoPoint | null> {
		if (!input.address) return input.location
		if (isSameAddress(store.address, input.address) && input.location) return input.location

		return this.geocoding.locate(input.address).catch(() => null)
	}
}
