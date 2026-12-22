import { env } from "@/env"
import "server-only"

export const STRAPI_URL = env.STRAPI_URL
export const STRAPI_API_TOKEN = env.STRAPI_READ_ONLY_ARTICLES_TOKEN

export const ARTICLE_FIELDS = ["title", "description", "slug", "locale", "publishedAt"] as const

export const DEFAULT_BLOG_PAGE_SIZE = 10 // in strapi we already have limit for -1 (unlimited) initially on strapi default config, did this to get all articles categories etc in once. but for this blog use case and security default to 10 for this only.
export const DEFAULT_CATEGORY_PAGE_SIZE = 12

export const MEDIA_FIELDS = ["url", "alternativeText", "width", "height"] as const

export const BLOG_CACHE_TAGS = {
  articles: "articles",
  articlesByLocale: (locale: string) => `articles-${locale}`,
  article: (locale: string, slug: string) => `article-${locale}-${slug}`,
  categories: "categories",
  categoriesByLocale: (locale: string) => `categories-${locale}`,
  category: (locale: string, slug: string) => `category-${locale}-${slug}`,
} as const

export const ARTICLE_POPULATE = {
  cover: { fields: MEDIA_FIELDS },
  author: { fields: ["name"] },
  categories: { fields: ["name", "slug"] },
  blocks: {
    on: {
      "shared.rich-text": true,
      "shared.quote": true,
      "shared.media": {
        populate: {
          file: { fields: MEDIA_FIELDS },
        },
      },
      "shared.slider": {
        populate: {
          files: { fields: MEDIA_FIELDS },
        },
      },
    },
  },
  localizations: {
    fields: ["locale", "slug", "title"],
  },
} as const

export const CATEGORY_FIELDS = ["name", "slug", "description", "locale"] as const

export const CATEGORY_POPULATE = {
  localizations: {
    fields: ["locale", "slug", "name"],
  },
} as const
