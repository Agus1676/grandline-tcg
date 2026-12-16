export type ProductStatus = 'draft' | 'published' | 'archived';

export type GameType = 'pokemon' | 'onepiece' | 'yugioh' | 'magic' | 'dragonball' | 'accessories' | 'other';

export type TcgCategory =
  | 'booster_box'
  | 'etb'
  | 'singles'
  | 'packs'
  | 'accessories'
  | 'special_collection'
  | 'preorder';

export interface Category {
  id: string;
  name: string;
  slug: string;
  game: GameType;
  description?: string;
  imageUrl?: string;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  productId: string;
  sku: string;
  title: string;
  condition?: string;
  language?: string;
  priceUsd: number;
  compareAtPriceUsd?: number;
  stock: number;
  isDefault?: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  altText: string;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku?: string;
  game: GameType;
  tcgCategory: TcgCategory;
  expansion: string;
  cardRarity?: string;
  cardNumber?: string;
  language: 'Japonés' | 'Inglés' | 'Chino simplificado' | 'Español' | 'Multi';
  condition: 'Sellado Nuevo' | 'Near Mint (NM)' | 'Mint' | 'Lightly Played (LP)' | 'Moderately Played (MP)' | 'Heavily Played (HP)' | 'Damaged' | 'Graded PSA 10' | 'Graded PSA 9' | 'Graded PSA 7';
  finish?: 'Normal' | 'Reverse Holo' | 'Holo' | 'Full Art';
  realPhotoUrl?: string;
  tagline: string;
  description: string;
  status: ProductStatus;
  images: ProductImage[];
  variants: ProductVariant[];
  priceUsd: number;
  costUsd?: number;              // Costo privado para calcular ganancia neta
  compareAtPriceUsd?: number;
  stock: number;
  minStockAlert?: number;
  hideWhenOutOfStock?: boolean;
  isFeatured?: boolean;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  isPreorder?: boolean;
  releaseDate?: string;
  rating: number;
  reviewCount: number;
  features?: string[];
  specs?: Record<string, string>;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  variantId: string;
  variantTitle: string;
  language?: string;
  condition?: string;
  game: GameType;
  priceUsd: number;
  unitPriceArs: number;
  compareAtPriceUsd?: number;
  imageUrl: string;
  quantity: number;
  maxStock: number;
}

export interface CustomerShippingAddress {
  fullName: string;
  email: string;
  phone: string;
  dni: string;
  deliveryMethod: 'shipping' | 'pickup';
  shippingZone?: 'caba' | 'gba' | 'interior';
  shippingZoneName?: string;
  street: string;
  number: string;
  apartment?: string;
  city: string;
  province: string;
  postalCode: string;
  deliveryNotes?: string;
}

export type PaymentStatus = 'pending' | 'approved' | 'rejected' | 'refunded' | 'cancelled';
export type FulfillmentStatus = 'unfulfilled' | 'reviewing_receipt' | 'preparing' | 'ready_for_pickup' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  variantId: string;
  variantTitle: string;
  sku: string;
  unitPriceUsd: number;
  unitPriceArs: number;
  unitCostUsd?: number;
  quantity: number;
  totalPriceArs: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerDni: string;
  deliveryMethod: 'shipping' | 'pickup';
  shippingAddress?: CustomerShippingAddress;
  items: OrderItem[];
  subtotalUsd: number;
  subtotalArs: number;
  shippingFeeArs: number;
  discountArs: number;
  gatewayFeeArs?: number;
  totalArs: number;
  totalUsd: number;
  exchangeRateUsed: number;
  paymentStatus: PaymentStatus;
  fulfillmentStatus: FulfillmentStatus;
  paymentMethod: 'mercadopago' | 'transferencia' | 'efectivo_retiro' | 'efectivo_ars' | 'efectivo_usd' | 'paypal' | 'cripto_usd';
  source?: 'web' | 'instagram' | 'whatsapp' | 'mostrador';
  mercadopagoPaymentId?: string;
  trackingNumber?: string;
  shippingCarrier?: string;
  notes?: string;
}

export interface ExchangeRateSettings {
  blueRate: number;
  isAuto: boolean;
  spreadPercent: number;
  spreadFixedArs?: number;
  lastUpdated: string;
  officialRate?: number;
}

export interface HeroSlide {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaLink: string;
  secondaryText?: string;
  secondaryLink?: string;
  imageUrl: string;
  accentColor?: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percent' | 'fixed_ars' | 'fixed_usd' | 'free_shipping';
  value: number;
  minPurchaseUsd: number;
  maxUses: number;
  maxUsesPerUser?: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
  excludePreorder?: boolean;
  categoryScope: 'all' | GameType;
}

export interface PriceHistoryEntry {
  id: string;
  createdAt: string;
  description: string;
  affectedCount: number;
  previousPrices: Record<string, { priceUsd: number; compareAtPriceUsd?: number }>;
  rolledBack?: boolean;
}

export interface StockMovement {
  id: string;
  createdAt: string;
  productId: string;
  productName: string;
  delta: number;
  previousStock: number;
  newStock: number;
  reason: 'venta_web' | 'venta_manual' | 'reposicion' | 'ajuste_admin';
  note?: string;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  dni: string;
  totalSpentArs: number;
  totalSpentUsd: number;
  ordersCount: number;
  lastOrderAt: string;
  tag: 'VIP' | 'Mayorista' | 'Habitual' | 'Nuevo';
  notes?: string;
}

export type AdminRole = 'admin_total' | 'deposito' | 'editor_catalogo';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  totpEnabled?: boolean;
  lastLoginAt?: string;
}

export interface AbandonedCart {
  id: string;
  sessionId: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  items: Array<{ productId: string; productName: string; quantity: number; priceUsd: number }>;
  totalUsd: number;
  totalArs: number;
  recovered: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  createdAt: string;
  userId?: string;
  userEmail?: string;
  ip?: string;
  action: string;
  entityType: string;
  entityId?: string;
  oldValue?: unknown;
  newValue?: unknown;
}

export interface HomeSectionConfig {
  id: string;
  label: string;
  enabled: boolean;
  order: number;
}

export interface StoreSettings {
  storeName: string;
  legalName: string;
  slogan?: string;
  supportPhone: string;
  supportPhoneRaw: string;
  supportEmail: string;
  saleNotificationsEnabled?: boolean;
  saleNotificationEmail?: string;
  whatsappDefaultMsg?: string;
  instagram: string;
  instagramHandle: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  hoursDescription: string;
  pickupAddress: string;
  freeShippingThresholdArs: number;
  flatShippingRateArs: number;
  cabaShippingArs?: number;
  gbaShippingArs?: number;
  gba2ShippingArs?: number;
  gba3ShippingArs?: number;
  interiorShippingArs?: number;
  transferDiscountPercent: number;
  volumeDiscountThresholdUsd: number;
  volumeDiscountMinItems?: number;
  volumeDiscountPercent: number;
  installmentsCount: number;
  bankAlias: string;
  bankCbu: string;
  bankHolder: string;
  bankName?: string;
  cuit?: string;
  bankUsdAlias?: string;
  bankUsdCbu?: string;
  bankUsdAccount?: string;
  bankUsdHolder?: string;
  bankUsdName?: string;
  bankUsdCuil?: string;
  mpEnabled?: boolean;
  mpPublicKey?: string;
  mpAccessToken?: string;
  transferEnabled?: boolean;
  cashEnabled?: boolean;
  topBannerText: string;
  topBannerEnabled?: boolean;
  heroSlides: HeroSlide[];
  homeSections?: HomeSectionConfig[];
  sealedSectionTitle: string;
  singlesSectionTitle: string;
  accessoriesSectionTitle: string;
  developerCredit?: string;
  maintenanceMode?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  ga4Id?: string;
  metaPixelId?: string;
  tiktokPixelId?: string;
  faqContent?: string;
  shippingPolicyContent?: string;
  termsContent?: string;
  exchangeRate: ExchangeRateSettings;
}
