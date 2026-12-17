import type { UiLink } from './ui'

declare module 'nuxt/schema' {
  interface AppConfigInput {
    siteName: string
    recordActions?: UiLink[]
  }

  // Nuxt infers the type of useAppConfig() from the app.config files, and no site declares recordActions
  interface CustomAppConfig {
    recordActions?: UiLink[]
  }
}

export {}
