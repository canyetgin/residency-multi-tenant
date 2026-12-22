import { defineRouting } from "next-intl/routing"

export const LOCALES = ["en", "tr"] as const

export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: "en",
  // disabled default alternate headers because lib/seo.ts (we imort it in sitemap and pages) handles everything consistently:
  // 1. next-intl only sets hreflang in http headers, it never generates canonical tags
  // 2. middleware headers only run on page visits and don't populate sitemap.xml
  // 3. it blindly injects hreflang on noindex routes and missing translations before db checks
  // 4. it relies on incoming request host headers instead of guaranteeing our exact production domain
  alternateLinks: false,
  pathnames: {
    "/": "/",
    "/auth/verify": "/auth/verify",
    "/dashboard": "/dashboard",
    "/forgot-password": "/forgot-password",
    "/about": {
      en: "/about",
      tr: "/hakkimizda",
    },
    "/contact": {
      en: "/contact",
      tr: "/iletisim",
    },
    "/blog": {
      en: "/blog",
      tr: "/haberler",
    },
    "/blog/[slug]": {
      en: "/blog/[slug]",
      tr: "/haberler/[slug]",
    },
    "/blog/category/[slug]": {
      en: "/blog/category/[slug]",
      tr: "/haberler/kategori/[slug]",
    },
    "/auth/login": {
      en: "/auth/login",
      tr: "/auth/giris-yap",
    },
    "/auth/register": {
      en: "/auth/register",
      tr: "/auth/kayit-ol",
    },
  },
})

export const DEFAULT_LOCALE = routing.defaultLocale

export type Locale = (typeof routing.locales)[number]

export type AllPathnames = keyof typeof routing.pathnames

export type StaticPathname = Exclude<AllPathnames, `${string}[${string}]${string}`>

export type DynamicPathname = Extract<AllPathnames, `${string}[${string}]${string}`>
