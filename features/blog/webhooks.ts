import { StrapiWebhookPayload } from "@/schemas/common.schema"
import { revalidateTag } from "next/cache"
import "server-only"
import { BLOG_CACHE_TAGS } from "./constants"

export function revalidateBlogFromWebhook({ model, entry }: StrapiWebhookPayload) {
  const { locale, slug } = entry

  // used { expire: 0 }, immediately invalidates the cache cuz i have no tolerancy for old data maybe bc i have adhd :D so need do this to instead of serving stale content ("max" uses SWR)
  if (model === "article") {
    if (locale && slug) {
      revalidateTag(BLOG_CACHE_TAGS.article(locale, slug), { expire: 0 })
    }
    if (locale) {
      revalidateTag(BLOG_CACHE_TAGS.articlesByLocale(locale), { expire: 0 })
    }
    revalidateTag(BLOG_CACHE_TAGS.articles, { expire: 0 })
  }

  if (model === "category") {
    if (locale && slug) {
      revalidateTag(BLOG_CACHE_TAGS.category(locale, slug), { expire: 0 })
    }
    if (locale) {
      revalidateTag(BLOG_CACHE_TAGS.categoriesByLocale(locale), { expire: 0 })
      revalidateTag(BLOG_CACHE_TAGS.articlesByLocale(locale), { expire: 0 })
    }
    revalidateTag(BLOG_CACHE_TAGS.categories, { expire: 0 })
    revalidateTag(BLOG_CACHE_TAGS.articles, { expire: 0 })
  }
}
