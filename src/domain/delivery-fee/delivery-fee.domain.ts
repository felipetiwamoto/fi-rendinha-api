export type GeoPoint = {
	latitude: number
	longitude: number
}

/** Regra de preço da entrega, configurada pela loja. */
export type DeliveryPricing = {
	/** Valor cobrado em qualquer entrega, mesmo na esquina. */
	baseFeeCents: number
	/** Somado por quilômetro de distância. */
	perKmCents: number
	/** Acima disso a loja não entrega. */
	maxDistanceKm: number
}

export type DeliveryQuote = {
	/** Distância estimada pelas ruas, já com o fator de correção. */
	distanceKm: number
	feeCents: number
}

const EARTH_RADIUS_KM = 6371

/**
 * A haversine dá a distância em linha reta; pelas ruas o caminho é maior. 1,3 é a média usada
 * em logística urbana. Trocar por distância real (OSRM, Google Distance Matrix) muda só quem calcula
 * distanceKm, não a regra de preço.
 */
export const ROAD_FACTOR = 1.3

/** Taxa arredondada para cima em múltiplos de R$ 0,50, para não aparecer R$ 9,37. */
const FEE_ROUNDING_CENTS = 50

const toRadians = (degrees: number): number => {
	return (degrees * Math.PI) / 180
}

/** Distância em linha reta entre dois pontos da superfície da Terra, em km. */
export const haversineKm = (from: GeoPoint, to: GeoPoint): number => {
	const deltaLatitude = toRadians(to.latitude - from.latitude)
	const deltaLongitude = toRadians(to.longitude - from.longitude)
	const a =
		Math.sin(deltaLatitude / 2) ** 2 +
		Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(deltaLongitude / 2) ** 2
	return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))
}

/** Estimativa pelas ruas, com uma casa decimal. */
export const estimateRoadDistanceKm = (from: GeoPoint, to: GeoPoint): number => {
	return Math.round(haversineKm(from, to) * ROAD_FACTOR * 10) / 10
}

/** null quando o endereço está fora do raio de entrega. */
export const calculateDeliveryFee = (pricing: DeliveryPricing, distanceKm: number): DeliveryQuote | null => {
	if (distanceKm > pricing.maxDistanceKm) return null

	const rawCents = pricing.baseFeeCents + pricing.perKmCents * distanceKm
	const feeCents = Math.ceil(rawCents / FEE_ROUNDING_CENTS) * FEE_ROUNDING_CENTS
	return { distanceKm, feeCents }
}
