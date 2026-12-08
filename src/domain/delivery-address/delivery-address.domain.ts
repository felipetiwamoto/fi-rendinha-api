export type DeliveryAddress = {
	/** CEP, só os 8 dígitos. */
	postalCode: string
	street: string
	number: string
	complement: string
	district: string
	city: string
	/** Sigla da UF, ex.: SP. */
	state: string
}
