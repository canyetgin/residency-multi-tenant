"use client"

import { FlagIcon } from "@/components/flag-icon"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { useLocale, useTranslations } from "next-intl"
import { useParams } from "next/navigation"
import { useTransition } from "react"

export const LocaleSwitcher = () => {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const pathname = usePathname()
  const params = useParams()

  const currentLocale = useLocale() as Locale
  const t = useTranslations("languageSwitcher")

  function onSelectChange(value: Locale | null) {
    if (!value || value === currentLocale) return

    // useParams only knows the current URL slug, not the translated slug from Strapi (e.g. /en/blog/xxxx -> /tr/haberler/yyyyy).
    // we read the target slug from the hreflang alternate tag that generateMetadata already rendered in <head>, avoiding extra fetches or context boilerplate.
    const alternateHref = document
      .querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${value}"]`)
      ?.getAttribute("href")

    const hreflangSlug = alternateHref
      ? new URL(alternateHref).pathname.split("/").filter(Boolean).pop()
      : undefined

    startTransition(() => {
      // if the content is unpublished in the target locale (no hreflang tag), fallback to the closest valid static parent route instead of hitting a 404.
      if ("slug" in params && !hreflangSlug) {
        const segments = pathname.split("/").filter(Boolean)

        // if the content is not published in the target locale (no hreflang tag), redirect to the closest valid parent page instead of hitting a 404.
        // usePathname() returns the route key from routing.ts (not the translated url), so we trim segments backwards until we match a real static route in routing.pathnames
        // (for ex: on blog/category/x with no translation, it skips invalid blog/category and jumps to /blog, or "/" if none).
        const parentPath =
          segments
            .map((_, i) => `/${segments.slice(0, segments.length - i).join("/")}`)
            .find((candidate) => !candidate.includes("[") && candidate in routing.pathnames) ?? "/"

        // @ts-expect-error -- parentPath is validated against routing.pathnames at runtime
        router.replace(parentPath, { locale: value })
        return
      }

      // decodeURIComponent is required because buildLocalizedUrls applies encodeURI for non-ASCII slugs (e.g. Turkish/Arabic), preventing double-encoding by next-intl router
      const nextParams =
        "slug" in params && hreflangSlug
          ? { ...params, slug: decodeURIComponent(hreflangSlug) }
          : params

      router.replace(
        // @ts-expect-error -- pathnames parameter type safety bypass
        { pathname, params: nextParams },
        { locale: value }
      )
    })
  }

  return (
    <Select value={currentLocale} onValueChange={onSelectChange} disabled={isPending}>
      <SelectTrigger className="w-full max-w-36" aria-label={t("label")}>
        <span className="flex items-center gap-1.5 pointer-events-none">
          <FlagIcon country={currentLocale} />
          <SelectValue>{t(currentLocale)}</SelectValue>
        </span>
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>{t("label")}</SelectLabel>
          {routing.locales.map((locale) => (
            <SelectItem key={locale} value={locale} lang={locale} className="cursor-pointer">
              <div className="flex items-center gap-1.5 pointer-events-none">
                <FlagIcon country={locale} />
                <span>{t(locale)}</span>
              </div>
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}
