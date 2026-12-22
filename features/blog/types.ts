import type { Article, Articles, Categories, Category } from "@/schemas/blog.schema"
import type { PaginationMeta } from "@/schemas/common.schema"
import type { NextResponse } from "next/server"

export type GetAllArticlesResponse = Promise<Articles>

export type GetPaginatedArticlesResponse = Promise<{
  articles: Articles
  pagination: PaginationMeta
}>

export type GetArticleBySlugResponse = Promise<Article | null>

export type GetAllCategoriesResponse = Promise<Categories>

export type GetPaginatedCategoriesResponse = Promise<{
  categories: Categories
  pagination: PaginationMeta
}>

export type GetCategoryBySlugResponse = Promise<Category | null>

export type RevalidateBlogWebhookResponse = Promise<
  | NextResponse<{
      error: string
    }>
  | NextResponse<{
      success: boolean
      data: {
        model: string
        locale: string | null
        slug: string | null
      }
    }>
>
