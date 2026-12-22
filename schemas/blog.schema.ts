import { DEFAULT_BLOG_PAGE_SIZE, DEFAULT_CATEGORY_PAGE_SIZE } from "@/features/blog/constants"
import { z } from "zod"
import { LocaleParamSchema, PaginationParamsSchema, SlugParamSchema } from "./common.schema"

export const GetArticlesParamsSchema = z.object({
  ...LocaleParamSchema.shape,
  ...PaginationParamsSchema.shape,
  pageSize: z.coerce.number().int().positive().max(100).catch(DEFAULT_BLOG_PAGE_SIZE),
  categorySlug: SlugParamSchema.shape.slug.optional(),
})

export const GetCategoriesParamsSchema = z.object({
  ...LocaleParamSchema.shape,
  ...PaginationParamsSchema.shape,
  pageSize: z.coerce.number().int().positive().max(100).catch(DEFAULT_CATEGORY_PAGE_SIZE),
})

export type GetArticlesParams = Partial<z.input<typeof GetArticlesParamsSchema>>
export type GetCategoriesParams = Partial<z.input<typeof GetCategoriesParamsSchema>>

export const mediaDTOSchema = z.object({
  id: z.number(),
  documentId: z.string().nullish(),
  url: z.string(),
  alternativeText: z.string().nullish(),
  width: z.number().nullish(),
  height: z.number().nullish(),
})

export type Media = z.infer<typeof mediaDTOSchema>

export const authorDTOSchema = z.object({
  id: z.number(),
  documentId: z.string().nullish(),
  name: z.string(),
})

export type Author = z.infer<typeof authorDTOSchema>

export const categorySummaryDTOSchema = z.object({
  id: z.number(),
  documentId: z.string().nullish(),
  name: z.string(),
  slug: z.string(),
})

export const categoryDTOSchema = categorySummaryDTOSchema.extend({
  description: z.string().nullish(),
  locale: LocaleParamSchema.shape.locale,
  localizations: z
    .array(
      z.object({
        id: z.number(),
        documentId: z.string().nullish(),
        locale: LocaleParamSchema.shape.locale,
        slug: z.string(),
        name: z.string(),
      })
    )
    .nullish(),
})

export type Category = z.infer<typeof categoryDTOSchema>

export const categoriesDTOSchema = z.array(categoryDTOSchema)

export type Categories = z.infer<typeof categoriesDTOSchema>

export const articleBlockSchema = z.discriminatedUnion("__component", [
  z
    .object({
      id: z.number(),
      __component: z.literal("shared.rich-text"),
      body: z.string().nullish(),
    })
    .loose(),
  z
    .object({
      id: z.number(),
      __component: z.literal("shared.quote"),
      title: z.string().nullish(),
      body: z.string().nullish(),
    })
    .loose(),
  z
    .object({
      id: z.number(),
      __component: z.literal("shared.media"),
      file: mediaDTOSchema.nullish(),
    })
    .loose(),
  z
    .object({
      id: z.number(),
      __component: z.literal("shared.slider"),
      files: z.array(mediaDTOSchema).nullish(),
    })
    .loose(),
])

export type ArticleBlock = z.infer<typeof articleBlockSchema>

export const articleDTOSchema = z.object({
  id: z.number(),
  documentId: z.string().nullish(),
  title: z.string(),
  description: z.string().nullish(),
  slug: z.string(),
  locale: LocaleParamSchema.shape.locale,
  publishedAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
  cover: mediaDTOSchema.nullish(),
  author: authorDTOSchema.nullish(),
  categories: z.array(categorySummaryDTOSchema).nullish(),
  blocks: z.array(articleBlockSchema).nullish(),
  localizations: z
    .array(
      z.object({
        id: z.number(),
        documentId: z.string().nullish(),
        locale: LocaleParamSchema.shape.locale,
        slug: z.string(),
        title: z.string(),
      })
    )
    .nullish(),
})

export type Article = z.infer<typeof articleDTOSchema>

export const articlesDTOSchema = z.array(articleDTOSchema)

export type Articles = z.infer<typeof articlesDTOSchema>
