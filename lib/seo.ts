import { env } from "@/env"
import { getPathname } from "@/i18n/navigation"
import { AllPathnames, DEFAULT_LOCALE, Locale, LOCALES, StaticPathname } from "@/i18n/routing"
import type { Metadata, MetadataRoute } from "next"
import "server-only"

type SiteMapImage = NonNullable<MetadataRoute.Sitemap[number]["images"]>[number]
export type SiteMapVideo = NonNullable<MetadataRoute.Sitemap[number]["videos"]>[number]

export type LocalizedContent = {
  locale: Locale
  slug: string
  localizations?: ReadonlyArray<{ locale: Locale; slug: string }> | null
}

// what if a post is published in only 1 or N locales with different slugs per locale? builds URLs only for actually published locales
export const buildLocalizedUrls = (
  pathname: AllPathnames,
  content?: LocalizedContent
): Partial<Record<Locale, string>> => {
  if (!content) {
    return Object.fromEntries(
      LOCALES.map((locale) => [
        locale,
        encodeURI(
          `${env.HOST_NAME}${getPathname({
            locale,
            href: pathname as StaticPathname,
          })}`
        ),
      ])
    )
  }

  const entries = [
    { locale: content.locale, slug: content.slug },
    ...(content.localizations ?? []).map((loc) => ({ locale: loc.locale, slug: loc.slug })),
  ]

  return Object.fromEntries(
    entries.map((item) => [
      item.locale,
      encodeURI(
        `${env.HOST_NAME}${getPathname({
          locale: item.locale,
          href: { pathname, params: { slug: item.slug } } as never,
          forcePrefix: true,
        })}`
      ),
    ])
  )
}

export const buildPageAlternates = (
  pathname: AllPathnames,
  localeOrContent: Locale | LocalizedContent
): NonNullable<Metadata["alternates"]> => {
  const isContent = typeof localeOrContent === "object"
  const locale = isContent ? localeOrContent.locale : localeOrContent
  const localizedUrls = buildLocalizedUrls(pathname, isContent ? localeOrContent : undefined)

  return {
    canonical: localizedUrls[locale],
    languages: {
      ...localizedUrls,
      "x-default": localizedUrls[DEFAULT_LOCALE] ?? localizedUrls[locale], // for best practise. if the locale wont match w/ user's locale, this will be default.
    },
  }
}

export const buildSitemapEntry = ({
  pathname,
  locale,
  content,
  lastModified,
  videos,
  images,
}: {
  pathname: AllPathnames
  locale: Locale
  content?: LocalizedContent
  lastModified?: Date | string
  videos?: SiteMapVideo[] | SiteMapVideo
  images?: SiteMapImage[] | SiteMapImage
}): MetadataRoute.Sitemap[number] => {
  const localizedUrls = buildLocalizedUrls(pathname, content)
  const url = localizedUrls[locale] ?? ""

  return {
    url,
    images: images ? [images].flat() : undefined,
    videos: videos ? [videos].flat() : undefined,
    lastModified,
    //omitted and didnt set frequency, and priority
    //according to google docs 2026: google ignores it bc of people mostly gives inaccurate values
    alternates: {
      languages: {
        ...localizedUrls,
        "x-default": localizedUrls[DEFAULT_LOCALE] ?? url, // for best practise. if the locale wont match w/ user's locale, this will be default.
      },
    },
  }
}

// includes all kinda langs. even turkish even arabic and rtl
export const slugify = (text: string): string =>
  text
    .normalize("NFC")
    .toLowerCase()
    .replace(/\u0307/g, "")
    .trim()
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
