/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RAZOR_PAY_KEY_ID: string
  readonly VITE_API_URL: string
  readonly VITE_RENEWAL_TIME_BEFORE_EXPIRY: string
  readonly VITE_ROLE_MEMBER: string
  readonly VITE_TNSF_API_URL: string
  readonly VITE_CONSUMER_KEY: string
  readonly VITE_CONSUMER_SECRET: string
  readonly VITE_TENANT_ID: string
  readonly VITE_THULIR_AMOUNT: string
  readonly VITE_MEMBERSHIP_AMOUNT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
