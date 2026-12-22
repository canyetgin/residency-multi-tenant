import { getAllArticles, getAllCategories } from "@/features/blog/queries"
import { LOCALES, StaticPathname } from "@/i18n/routing"
import { buildSitemapEntry } from "@/lib/seo"
import { MetadataRoute } from "next"

const NEXT_BUILD_DATE = new Date()
const STATIC_PATHS: StaticPathname[] = ["/", "/about", "/contact", "/blog"]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, categories] = await Promise.all([getAllArticles(), getAllCategories()])

  const staticEntries = STATIC_PATHS.flatMap((pathname) =>
    LOCALES.map((locale) =>
      buildSitemapEntry({
        pathname,
        locale,
        lastModified: NEXT_BUILD_DATE,
      })
    )
  )

  const articleEntries = articles.map((article) =>
    buildSitemapEntry({
      pathname: "/blog/[slug]",
      locale: article.locale,
      content: article,
      lastModified: article.updatedAt ?? article.publishedAt ?? undefined,
      images: article.cover?.url ?? undefined,
    })
  )

  const categoryEntries = categories.map((category) =>
    buildSitemapEntry({
      pathname: "/blog/category/[slug]",
      locale: category.locale,
      content: category,
    })
  )

  return [...staticEntries, ...articleEntries, ...categoryEntries]
}
