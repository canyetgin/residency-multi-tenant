import { z } from "zod"

export const mediaDTOSchema = z.object({
  url: z.string(),
  alternativeText: z.string().nullable(),
  width: z.number().nullable(),
  height: z.number().nullable(),
})

export type ArticleMedia = z.infer<typeof mediaDTOSchema>

export const articleBlockDTOSchema = z.discriminatedUnion("__component", [
  z.object({
    __component: z.literal("shared.rich-text"),
    id: z.number(),
    body: z.string(),
  }),
  z.object({
    __component: z.literal("shared.quote"),
    id: z.number(),
    title: z.string().nullable(),
    body: z.string().nullable(),
  }),
  z.object({
    __component: z.literal("shared.media"),
    id: z.number(),
    file: mediaDTOSchema.nullable(),
  }),
  z.object({
    __component: z.literal("shared.slider"),
    id: z.number(),
    files: z.array(mediaDTOSchema),
  }),
])

export type ArticleBlock = z.infer<typeof articleBlockDTOSchema>

export const articleDTOSchema = z.object({
  documentId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  slug: z.string(),
  locale: z.string(),
  publishedAt: z.string(),
  cover: mediaDTOSchema.nullable(),
  author: z
    .object({
      documentId: z.string(),
      name: z.string(),
    })
    .nullable(),
  categories: z.array(
    z.object({
      documentId: z.string(),
      name: z.string(),
      slug: z.string(),
    })
  ),
  blocks: z.array(articleBlockDTOSchema),
  localizations: z
    .array(
      z.object({
        locale: z.string(),
        slug: z.string(),
        title: z.string(),
      })
    )
    .optional(),
})

export type Article = z.infer<typeof articleDTOSchema>

export const articlesDTOSchema = z.array(articleDTOSchema)

export type Articles = z.infer<typeof articlesDTOSchema>
