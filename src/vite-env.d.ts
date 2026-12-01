/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_MERCADOPAGO_PUBLIC_KEY: string;
  readonly VITE_STORE_NAME: string;
  readonly VITE_STORE_INSTAGRAM: string;
  readonly VITE_STORE_WHATSAPP: string;
  readonly VITE_FREE_SHIPPING_THRESHOLD: string;
  readonly VITE_DEFAULT_BLUE_RATE: string;
  readonly VITE_SITE_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
