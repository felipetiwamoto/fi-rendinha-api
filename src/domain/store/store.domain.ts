import { randomBytes, randomUUID } from 'node:crypto'
import { DomainError } from '../domain.error.js'
import {
	calculateDeliveryFee,
	estimateRoadDistanceKm,
	type DeliveryPricing,
	type DeliveryQuote,
	type GeoPoint,
} from '../delivery-fee/delivery-fee.domain.js'
import type { DeliveryAddress } from '../delivery-address/delivery-address.domain.js'
import { Fulfillment } from '../order/order.domain.js'
import {
	OpeningMode,
	addDays,
	createEmptySchedule,
	getAvailableSlots,
	getZonedMoment,
	isWithinSchedule,
	type DatedBusyRange,
	type WeeklySchedule,
} from '../schedule/schedule.domain.js'

export type StoreProps = {
	id: string
	/** Conta de loja na SN Auth. */
	authUserID: string
	/** Parte editável do endereço da página, tirada do nome. */
	slug: string
	/** Código fixo da loja: fica no fim do link e é por ele que a loja é achada. Nunca muda. */
	code: string
	name: string
	/** WhatsApp, só dígitos com DDD. */
	phone: string
	address: DeliveryAddress | null
	/** Fuso IANA: aberto/fechado e agenda são calculados nele, nunca no do servidor. */
	timezone: string
	latitude: number | null
	longitude: number | null
	menuPageTitle: string
	menuPageDescription: string
	servicesPageTitle: string
	servicesPageDescription: string
	openingMode: OpeningMode
	openingSchedule: WeeklySchedule
	dineInEnabled: boolean
	pickupEnabled: boolean
	deliveryEnabled: boolean
	deliveryBaseFeeCents: number
	deliveryPerKmCents: number
	deliveryMaxDistanceKm: number
	servicesEnabled: boolean
	serviceSchedule: WeeklySchedule
	serviceCapacity: number
	serviceSlotMinutes: number
	orderSequence: number
	appointmentSequence: number
	createdAt: Date
	updatedAt: Date | null
}

export type StorePageCopy = {
	title: string
	description: string
}

export type StoreProfileChanges = {
	slug: string
	name: string
	phone: string
	address: DeliveryAddress | null
	timezone: string
	location: GeoPoint | null
}

export type FulfillmentSettings = {
	dineIn: boolean
	pickup: boolean
	delivery: boolean
	deliveryPricing: DeliveryPricing
}

export type ServiceSettings = {
	enabled: boolean
	schedule: WeeklySchedule
	/** Quantos atendimentos acontecem ao mesmo tempo. */
	capacity: number
	/** De quanto em quanto tempo um horário é oferecido. */
	slotMinutes: number
}

/** O MySQL devolve JSON como texto em algumas versões do driver. */
const readJson = <T>(value: T | string): T => {
	return typeof value === 'string' ? (JSON.parse(value) as T) : value
}

/** Uma loja por conta de loja da SN Auth. Nasce no primeiro acesso ao painel, com valores padrão. */
export class Store {
	static readonly DEFAULT_TIMEZONE = 'America/Sao_Paulo'
	/** Quantos dias à frente a agenda de serviços mostra (hoje incluso). */
	static readonly BOOKING_WINDOW_DAYS = 14

	/** Código no fim do link: duas lojas com o mesmo nome continuam com links diferentes. */
	static readonly CODE_LENGTH = 8
	static readonly SLUG_MAX_LENGTH = 50

	private constructor(private readonly props: StoreProps) {}

	/** "doceria-da-ana-1a2b3c4d" → "1a2b3c4d". A parte do nome pode mudar; o código não. */
	static codeFromPublicSlug(publicSlug: string): string {
		return publicSlug.slice(publicSlug.lastIndexOf('-') + 1)
	}

	static createDefault(authUserID: string, ownerName: string, now: Date = new Date()): Store {
		const name = ownerName.trim().slice(0, 60) || 'Minha loja'
		return new Store({
			id: randomUUID(),
			authUserID,
			slug: Store.slugify(name).slice(0, Store.SLUG_MAX_LENGTH) || 'loja',
			code: randomBytes(Store.CODE_LENGTH / 2).toString('hex'),
			name,
			phone: '',
			address: null,
			timezone: Store.DEFAULT_TIMEZONE,
			latitude: null,
			longitude: null,
			menuPageTitle: name,
			menuPageDescription: '',
			servicesPageTitle: 'Serviços',
			servicesPageDescription: '',
			openingMode: OpeningMode.SCHEDULE,
			openingSchedule: createEmptySchedule(),
			dineInEnabled: true,
			pickupEnabled: true,
			deliveryEnabled: false,
			deliveryBaseFeeCents: 0,
			deliveryPerKmCents: 0,
			deliveryMaxDistanceKm: 5,
			servicesEnabled: false,
			serviceSchedule: createEmptySchedule(),
			serviceCapacity: 1,
			serviceSlotMinutes: 30,
			orderSequence: 0,
			appointmentSequence: 0,
			createdAt: now,
			updatedAt: null,
		})
	}

	static restore(props: StoreProps): Store {
		// o MySQL devolve BOOLEAN como 0/1
		return new Store({
			...props,
			openingSchedule: readJson(props.openingSchedule),
			serviceSchedule: readJson(props.serviceSchedule),
			address: props.address === null ? null : readJson(props.address),
			dineInEnabled: Boolean(props.dineInEnabled),
			pickupEnabled: Boolean(props.pickupEnabled),
			deliveryEnabled: Boolean(props.deliveryEnabled),
			servicesEnabled: Boolean(props.servicesEnabled),
		})
	}

	/** "Doceria da Ana" → "doceria-da-ana" */
	static slugify(value: string): string {
		return value
			.normalize('NFD')
			.replace(/[̀-ͯ]/g, '')
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-+|-+$/g, '')
	}

	get id(): StoreProps['id'] {
		return this.props.id
	}
	get authUserID(): StoreProps['authUserID'] {
		return this.props.authUserID
	}
	get slug(): StoreProps['slug'] {
		return this.props.slug
	}
	get code(): StoreProps['code'] {
		return this.props.code
	}
	/** Endereço da página que vai no link e no QR code: nome + código. */
	get publicSlug(): string {
		return `${this.props.slug}-${this.props.code}`
	}
	get name(): StoreProps['name'] {
		return this.props.name
	}
	get phone(): StoreProps['phone'] {
		return this.props.phone
	}
	get address(): StoreProps['address'] {
		return this.props.address
	}
	get timezone(): StoreProps['timezone'] {
		return this.props.timezone
	}
	get openingMode(): StoreProps['openingMode'] {
		return this.props.openingMode
	}
	get openingSchedule(): StoreProps['openingSchedule'] {
		return this.props.openingSchedule
	}
	get servicesEnabled(): StoreProps['servicesEnabled'] {
		return this.props.servicesEnabled
	}
	get serviceSchedule(): StoreProps['serviceSchedule'] {
		return this.props.serviceSchedule
	}
	get serviceCapacity(): StoreProps['serviceCapacity'] {
		return this.props.serviceCapacity
	}
	get serviceSlotMinutes(): StoreProps['serviceSlotMinutes'] {
		return this.props.serviceSlotMinutes
	}
	get orderSequence(): StoreProps['orderSequence'] {
		return this.props.orderSequence
	}
	get appointmentSequence(): StoreProps['appointmentSequence'] {
		return this.props.appointmentSequence
	}

	get location(): GeoPoint | null {
		if (this.props.latitude === null || this.props.longitude === null) return null
		return { latitude: this.props.latitude, longitude: this.props.longitude }
	}

	get menuPage(): StorePageCopy {
		return { title: this.props.menuPageTitle, description: this.props.menuPageDescription }
	}

	get servicesPage(): StorePageCopy {
		return { title: this.props.servicesPageTitle, description: this.props.servicesPageDescription }
	}

	get fulfillmentSettings(): FulfillmentSettings {
		return {
			dineIn: this.props.dineInEnabled,
			pickup: this.props.pickupEnabled,
			delivery: this.props.deliveryEnabled,
			deliveryPricing: {
				baseFeeCents: this.props.deliveryBaseFeeCents,
				perKmCents: this.props.deliveryPerKmCents,
				maxDistanceKm: this.props.deliveryMaxDistanceKm,
			},
		}
	}

	get serviceSettings(): ServiceSettings {
		return {
			enabled: this.props.servicesEnabled,
			schedule: this.props.serviceSchedule,
			capacity: this.props.serviceCapacity,
			slotMinutes: this.props.serviceSlotMinutes,
		}
	}

	get enabledFulfillments(): Fulfillment[] {
		const enabled: Fulfillment[] = []
		if (this.props.dineInEnabled) enabled.push(Fulfillment.DINE_IN)
		if (this.props.pickupEnabled) enabled.push(Fulfillment.PICKUP)
		if (this.props.deliveryEnabled) enabled.push(Fulfillment.DELIVERY)
		return enabled
	}

	isOpen(now: Date = new Date()): boolean {
		if (this.props.openingMode === OpeningMode.OPEN) return true
		if (this.props.openingMode === OpeningMode.CLOSED) return false
		return isWithinSchedule(this.props.openingSchedule, getZonedMoment(this.props.timezone, now))
	}

	/** Dias que a agenda de serviços mostra ao cliente, de hoje em diante, no fuso da loja. */
	getBookingDates(now: Date = new Date()): string[] {
		const today = getZonedMoment(this.props.timezone, now).date
		return Array.from({ length: Store.BOOKING_WINDOW_DAYS }, (_, offset) => addDays(today, offset))
	}

	isWithinBookingWindow(date: string, now: Date = new Date()): boolean {
		return this.getBookingDates(now).includes(date)
	}

	/** Horários de início livres para um atendimento num dia; hoje, só a partir de agora. */
	getServiceSlots(durationMinutes: number, date: string, busy: DatedBusyRange[], now: Date = new Date()): string[] {
		const today = getZonedMoment(this.props.timezone, now)
		if (date < today.date) return []

		return getAvailableSlots({
			schedule: this.props.serviceSchedule,
			date,
			durationMinutes,
			stepMinutes: this.props.serviceSlotMinutes,
			capacity: this.props.serviceCapacity,
			busy: busy.filter((range) => range.date === date),
			nowMinute: date === today.date ? today.minutes : undefined,
		})
	}

	updateProfile(changes: StoreProfileChanges, now: Date = new Date()): void {
		this.props.slug = changes.slug
		this.props.name = changes.name
		this.props.phone = changes.phone
		this.props.address = changes.address
		this.props.timezone = changes.timezone
		this.props.latitude = changes.location?.latitude ?? null
		this.props.longitude = changes.location?.longitude ?? null
		this.props.updatedAt = now
	}

	updateMenuPage(copy: StorePageCopy, now: Date = new Date()): void {
		this.props.menuPageTitle = copy.title
		this.props.menuPageDescription = copy.description
		this.props.updatedAt = now
	}

	updateServicesPage(copy: StorePageCopy, now: Date = new Date()): void {
		this.props.servicesPageTitle = copy.title
		this.props.servicesPageDescription = copy.description
		this.props.updatedAt = now
	}

	updateOpeningHours(mode: OpeningMode, schedule: WeeklySchedule, now: Date = new Date()): void {
		this.props.openingMode = mode
		this.props.openingSchedule = schedule
		this.props.updatedAt = now
	}

	updateFulfillmentSettings(settings: FulfillmentSettings, now: Date = new Date()): void {
		if (!settings.dineIn && !settings.pickup && !settings.delivery)
			throw new DomainError('Mantenha pelo menos uma modalidade de atendimento habilitada.')

		this.props.dineInEnabled = settings.dineIn
		this.props.pickupEnabled = settings.pickup
		this.props.deliveryEnabled = settings.delivery
		this.props.deliveryBaseFeeCents = settings.deliveryPricing.baseFeeCents
		this.props.deliveryPerKmCents = settings.deliveryPricing.perKmCents
		this.props.deliveryMaxDistanceKm = settings.deliveryPricing.maxDistanceKm
		this.props.updatedAt = now
	}

	updateServiceSettings(settings: ServiceSettings, now: Date = new Date()): void {
		this.props.servicesEnabled = settings.enabled
		this.props.serviceSchedule = settings.schedule
		this.props.serviceCapacity = settings.capacity
		this.props.serviceSlotMinutes = settings.slotMinutes
		this.props.updatedAt = now
	}

	/** Valida se a loja entrega e calcula a taxa até o ponto do cliente. */
	quoteDelivery(destination: GeoPoint): DeliveryQuote {
		if (!this.props.deliveryEnabled) throw new DomainError('Esta loja não está fazendo entregas.')

		const origin = this.location
		if (!origin) throw new DomainError('A loja ainda não marcou a localização dela. Escolha outra modalidade.')

		const pricing = this.fulfillmentSettings.deliveryPricing
		const distanceKm = estimateRoadDistanceKm(origin, destination)
		const quote = calculateDeliveryFee(pricing, distanceKm)
		if (quote) return quote

		const distance = distanceKm.toLocaleString('pt-BR')
		const maxDistance = pricing.maxDistanceKm.toLocaleString('pt-BR')
		throw new DomainError(`Este endereço fica a uns ${distance} km. A loja entrega até ${maxDistance} km.`)
	}

	/** Próximo número de pedido. Só chame com a linha da loja travada (SELECT ... FOR UPDATE). */
	takeOrderNumber(): number {
		this.props.orderSequence += 1
		return this.props.orderSequence
	}

	/** Próximo número de agendamento. Só chame com a linha da loja travada (SELECT ... FOR UPDATE). */
	takeAppointmentNumber(): number {
		this.props.appointmentSequence += 1
		return this.props.appointmentSequence
	}

	toJSON(): StoreProps {
		return { ...this.props }
	}
}
