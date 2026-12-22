import { DEFAULT_LOCALE, LOCALES } from "@/i18n/routing"
import {
  articleDTOSchema,
  articlesDTOSchema,
  categoriesDTOSchema,
  categoryDTOSchema,
  GetArticlesParams,
  GetArticlesParamsSchema,
  GetCategoriesParams,
  GetCategoriesParamsSchema,
} from "@/schemas/blog.schema"
import { BySlugParamsSchema, PaginationMetaSchema } from "@/schemas/common.schema"
import { cacheLife, cacheTag } from "next/cache"
import qs from "qs"
import "server-only"
import {
  ARTICLE_FIELDS,
  ARTICLE_POPULATE,
  CATEGORY_FIELDS,
  CATEGORY_POPULATE,
  STRAPI_API_TOKEN,
  STRAPI_URL,
} from "./constants"
import {
  GetAllArticlesResponse,
  GetAllCategoriesResponse,
  GetArticleBySlugResponse,
  GetCategoryBySlugResponse,
  GetPaginatedArticlesResponse,
  GetPaginatedCategoriesResponse,
} from "./types"

//shouldnt accept any params and NEVER EVER expose this to client since client never can be request for 500000 articles and crashes the server or db etc.
//we need this func for buildtime purposes such as generateStaticParams and sitemap link generation :).
export async function getAllArticles(): GetAllArticlesResponse {
  "use cache"
  cacheLife("weeks")
  cacheTag("articles")

  const results = await Promise.all(
    LOCALES.map(async (locale) => {
      const query = qs.stringify(
        {
          locale,
          fields: [...ARTICLE_FIELDS, "updatedAt"],
          sort: ["publishedAt:desc"],
          populate: {
            cover: { fields: ["url"] },
            localizations: { fields: ["locale", "slug", "title"] },
          },
        },
        { encodeValuesOnly: true }
      )

      const res = await fetch(`${STRAPI_URL}/api/articles?${query}`, {
        headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      })

      if (!res.ok) {
        throw new Error(`Strapi API error`)
      }

      const json = await res.json()
      const parsed = articlesDTOSchema.safeParse(json?.data)
      if (!parsed.success) {
        throw new Error(`Invalid Strapi articles response`)
      }

      return parsed.data
    })
  )

  return results.flat()
}

export async function getPaginatedArticles(
  rawParams: GetArticlesParams = {}
): GetPaginatedArticlesResponse {
  "use cache"
  const parsedParams = GetArticlesParamsSchema.safeParse(rawParams)
  if (!parsedParams.success) {
    throw new Error(`Invalid getPaginatedArticles params`)
  }

  const { locale, page, pageSize, categorySlug } = parsedParams.data
  cacheLife("weeks")
  cacheTag("articles", `articles-${locale}`)

  const query = qs.stringify(
    {
      locale,
      fields: ARTICLE_FIELDS,
      sort: ["publishedAt:desc"],
      pagination: { page, pageSize },
      ...(categorySlug && {
        filters: { categories: { slug: { $eq: categorySlug } } },
      }),
      populate: ARTICLE_POPULATE,
    },
    { encodeValuesOnly: true }
  )

  const res = await fetch(`${STRAPI_URL}/api/articles?${query}`, {
    headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
  })

  if (!res.ok) {
    throw new Error(`Strapi API error`)
  }

  const json = await res.json()

  const parsedArticles = articlesDTOSchema.safeParse(json?.data)
  if (!parsedArticles.success) {
    throw new Error(`Invalid Strapi articles response`)
  }

  const parsedMeta = PaginationMetaSchema.safeParse(json?.meta)
  if (!parsedMeta.success) {
    throw new Error(`Invalid Strapi pagination response`)
  }

  return {
    articles: parsedArticles.data,
    pagination: parsedMeta.data.pagination,
  }
}

export async function getArticleBySlug(
  rawSlug: string,
  rawLocale: string = DEFAULT_LOCALE
): GetArticleBySlugResponse {
  "use cache"
  const parsedParams = BySlugParamsSchema.safeParse({ slug: rawSlug, locale: rawLocale })
  if (!parsedParams.success) {
    throw new Error(`Invalid getArticleBySlug params`)
  }

  const { slug, locale } = parsedParams.data
  cacheLife("weeks")
  cacheTag(`article-${locale}-${slug}`)

  const query = qs.stringify(
    {
      locale,
      fields: ARTICLE_FIELDS,
      filters: { slug: { $eq: slug } },
      populate: ARTICLE_POPULATE,
    },
    { encodeValuesOnly: true }
  )

  const res = await fetch(`${STRAPI_URL}/api/articles?${query}`, {
    headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
  })

  if (!res.ok) {
    throw new Error(`Strapi API error  `)
  }

  const json = await res.json()
  const rawItem = json?.data?.[0]
  if (!rawItem) return null

  const parsedArticle = articleDTOSchema.safeParse(rawItem)
  if (!parsedArticle.success) {
    throw new Error(`Invalid Strapi article response`)
  }

  return parsedArticle.data
}

//shouldnt accept any params and NEVER EVER expose this to client.
//we need this func for buildtime purposes such as generateStaticParams and sitemap link generation :).
export async function getAllCategories(): GetAllCategoriesResponse {
  "use cache"
  cacheLife("weeks")
  cacheTag("categories")

  const results = await Promise.all(
    LOCALES.map(async (locale) => {
      const query = qs.stringify(
        {
          locale,
          fields: CATEGORY_FIELDS,
          sort: ["name:asc"],
          populate: CATEGORY_POPULATE,
        },
        { encodeValuesOnly: true }
      )

      const res = await fetch(`${STRAPI_URL}/api/categories?${query}`, {
        headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
      })

      if (!res.ok) {
        throw new Error(`Strapi API error`)
      }

      const json = await res.json()
      const parsedCategories = categoriesDTOSchema.safeParse(json?.data)
      if (!parsedCategories.success) {
        throw new Error(`Invalid Strapi categories response`)
      }

      return parsedCategories.data
    })
  )

  return results.flat()
}

export async function getPaginatedCategories(
  rawParams: GetCategoriesParams = {}
): GetPaginatedCategoriesResponse {
  "use cache"
  const parsedParams = GetCategoriesParamsSchema.safeParse(rawParams)
  if (!parsedParams.success) {
    throw new Error(`Invalid getPaginatedCategories params `)
  }

  const { locale, page, pageSize } = parsedParams.data
  cacheLife("weeks")
  cacheTag("categories", `categories-${locale}`)

  const query = qs.stringify(
    {
      locale,
      fields: CATEGORY_FIELDS,
      sort: ["name:asc"],
      pagination: { page, pageSize },
      populate: CATEGORY_POPULATE,
    },
    { encodeValuesOnly: true }
  )

  const res = await fetch(`${STRAPI_URL}/api/categories?${query}`, {
    headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
  })

  if (!res.ok) {
    throw new Error(`Strapi API error`)
  }

  const json = await res.json()

  const parsedCategories = categoriesDTOSchema.safeParse(json?.data)
  if (!parsedCategories.success) {
    throw new Error(`Invalid Strapi categories response`)
  }

  const parsedMeta = PaginationMetaSchema.safeParse(json?.meta)
  if (!parsedMeta.success) {
    throw new Error(`Invalid Strapi pagination response`)
  }

  return {
    categories: parsedCategories.data,
    pagination: parsedMeta.data.pagination,
  }
}

export async function getCategoryBySlug(
  rawSlug: string,
  rawLocale: string = DEFAULT_LOCALE
): GetCategoryBySlugResponse {
  "use cache"
  const parsedParams = BySlugParamsSchema.safeParse({ slug: rawSlug, locale: rawLocale })
  if (!parsedParams.success) {
    throw new Error(`Invalid getCategoryBySlug params`)
  }

  const { slug, locale } = parsedParams.data
  cacheLife("weeks")
  cacheTag(`category-${locale}-${slug}`)

  const query = qs.stringify(
    {
      locale,
      fields: CATEGORY_FIELDS,
      filters: { slug: { $eq: slug } },
      populate: CATEGORY_POPULATE,
    },
    { encodeValuesOnly: true }
  )

  const res = await fetch(`${STRAPI_URL}/api/categories?${query}`, {
    headers: { Authorization: `Bearer ${STRAPI_API_TOKEN}` },
  })

  if (!res.ok) {
    throw new Error(`Strapi API error`)
  }

  const json = await res.json()
  const rawItem = json?.data?.[0]
  if (!rawItem) return null

  const parsedCategory = categoryDTOSchema.safeParse(rawItem)
  if (!parsedCategory.success) {
    throw new Error(`Invalid Strapi category response????`)
  }

  return parsedCategory.data
}
