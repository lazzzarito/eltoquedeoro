// @ts-check
import { defineConfig, envField } from 'astro/config';
import node from '@astrojs/node';

const SITE = process.env.SITE_URL || 'https://eltoquedeoro.com';

export default defineConfig({
  site: SITE,
  output: 'server',
  trailingSlash: 'never',
  adapter: node({ mode: 'standalone' }),
  markdown: {
    // Shiki emite estilos inline que la CSP estricta bloquea.
    syntaxHighlight: false,
  },
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: {
      prefixDefaultLocale: false,
    },
  },
  security: {
    checkOrigin: true,
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        "connect-src 'self'",
        "media-src 'none'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'none'",
      ],
      styleDirective: {
        resources: [{ resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
  env: {
    schema: {
      SITE_URL: envField.string({ context: 'server', access: 'public', optional: true }),
      SESSION_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
      OTP_PEPPER: envField.string({ context: 'server', access: 'secret', optional: true }),
      ADMIN_EMAILS: envField.string({ context: 'server', access: 'secret', optional: true }),
      AUTH_DEV_SHOW_CODE: envField.boolean({ context: 'server', access: 'secret', optional: true }),
      DATA_DIR: envField.string({ context: 'server', access: 'secret', optional: true }),
      DB_DRIVER: envField.enum({ context: 'server', access: 'secret', values: ['sqlite', 'mysql'], optional: true }),
      DB_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      DB_PORT: envField.number({ context: 'server', access: 'secret', optional: true }),
      DB_NAME: envField.string({ context: 'server', access: 'secret', optional: true }),
      DB_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      DB_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      DB_SSL: envField.boolean({ context: 'server', access: 'secret', optional: true }),
      DB_POOL_SIZE: envField.number({ context: 'server', access: 'secret', optional: true }),
      SMTP_HOST: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PORT: envField.number({ context: 'server', access: 'secret', optional: true }),
      SMTP_SECURE: envField.boolean({ context: 'server', access: 'secret', optional: true }),
      SMTP_USER: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_PASS: envField.string({ context: 'server', access: 'secret', optional: true }),
      SMTP_FROM: envField.string({ context: 'server', access: 'secret', optional: true }),
      VAPID_PUBLIC_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      VAPID_PRIVATE_KEY: envField.string({ context: 'server', access: 'secret', optional: true }),
      VAPID_SUBJECT: envField.string({ context: 'server', access: 'secret', optional: true }),
      CRON_SECRET: envField.string({ context: 'server', access: 'secret', optional: true }),
    },
  },
  vite: {
    build: {
      target: 'es2022',
    },
  },
});
