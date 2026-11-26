import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  server: {
    TURNSTILE_VERIFY_URL: z.url(),
    TURNSTILE_SECRET_KEY: z.string().min(1),
    HOST_NAME: z.url(),
    STRAPI_READ_ONLY_ARTICLES_TOKEN: z.string().min(1),
    STRAPI_URL: z.url(),
  },
  client: {
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: z.string().min(1),
  },
  runtimeEnv: {
    TURNSTILE_VERIFY_URL: process.env.TURNSTILE_VERIFY_URL,
    TURNSTILE_SECRET_KEY: process.env.TURNSTILE_SECRET_KEY,
    HOST_NAME: process.env.HOST_NAME,
    STRAPI_READ_ONLY_ARTICLES_TOKEN: process.env.STRAPI_READ_ONLY_ARTICLES_TOKEN,
    STRAPI_URL: process.env.STRAPI_URL,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  },
  emptyStringAsUndefined: true,
})
