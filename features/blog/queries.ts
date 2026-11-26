import { DEFAULT_LOCALE } from "@/i18n/routing"
import { articleDTOSchema, Articles, articlesDTOSchema, type Article } from "@/schemas/blog.schema"
import { cacheLife, cacheTag } from "next/cache"
import qs from "qs"
import "server-only"
import {
  ARTICLE_FIELDS,
  ARTICLE_POPULATE,
  DEFAULT_BLOG_PAGE_SIZE,
  STRAPI_API_TOKEN,
  STRAPI_URL,
} from "./constants"
import { StrapiPagination } from "./types"

//shouldnt accept any params and NEVER EVER expose this to client since client never can be request for 500000 articles and crashes the server or db etc.
//we need this func for buildtime purposes such as generateStaticParams and sitemap link generation :).
export async function getAllArticles() {
  "use cache"
  cacheLife("days")
  cacheTag("articles")
}

export async function getPaginatedArticles({
  locale = DEFAULT_LOCALE,
  page = 1,
  pageSize = DEFAULT_BLOG_PAGE_SIZE,
  categorySlug,
}: {
  locale?: string
  page?: number
  pageSize?: number
  categorySlug?: string
} = {}): Promise<{ articles: Articles; pagination: StrapiPagination }> {
  "use cache"
  cacheLife("days")
  cacheTag("articles", `articles-${locale}`) // HOW TO DO EFFİCENTLY WİTHOUT SO MUCH CACHE TAGS ? ayrıca category based ayırmak daha dogru olur galiba her cat kendi içinde ayrıca cache için. endustry nasıl yapıyor
  //gpt astraya sor sneior production grade, sunu da sor nextjs 16.4.6 ya gore cache tag bir tane verip diğerini vermeyim mi eğer next zaten parama gore yapıyorsa. validaiton senaryolarını da considere etmeli ama. ve tüm kodu scheme ile gonder verify etsin.
  // tüm kodu schema ile ebraber gondermeyi unutma.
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
    throw new Error(`Strapi API error (${res.status}): ${await res.text()}`)
  }

  const json = await res.json()

  const articles = articlesDTOSchema.parse(json?.data)
  const pagination = json?.meta?.pagination ?? {
    page,
    pageSize,
    pageCount: 0,
    total: 0,
  }
  return {
    articles,
    pagination,
  }
}

export async function getArticleBySlug(
  slug: string,
  locale = DEFAULT_LOCALE
): Promise<Article | null> {
  "use cache"
  cacheLife("days")
  cacheTag("articles", `articles-${locale}`, `article-${slug}-${locale}`)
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
    throw new Error(`Strapi API error (${res.status}): ${await res.text()}`)
  }

  const json = await res.json()
  const article = articleDTOSchema.parse(json?.data?.[0])

  return article ?? null
}
