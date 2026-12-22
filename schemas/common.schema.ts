import { DEFAULT_LOCALE, LOCALES } from "@/i18n/routing"
import { z } from "zod"

export const LocaleParamSchema = z.object({
  locale: z.string().pipe(z.enum(LOCALES)).catch(DEFAULT_LOCALE),
})

export const PaginationParamsSchema = z.object({
  page: z.coerce.number().int().positive().max(1000).catch(1),
  pageSize: z.coerce.number().int().positive().max(100).catch(10),
})

//prevent bots will send us huge payload and server bottleneck
export const SlugParamSchema = z.object({
  slug: z.string().trim().min(1).max(200),
})

export const BySlugParamsSchema = z.object({ ...LocaleParamSchema.shape, ...SlugParamSchema.shape })

export const PaginationMetaSchema = z.object({
  pagination: z.object({
    page: z.number(),
    pageSize: z.number(),
    pageCount: z.number(),
    total: z.number(),
  }),
})

export type PaginationMeta = z.infer<typeof PaginationMetaSchema>["pagination"]

export const StrapiWebhookSchema = z.object({
  event: z.string(),
  model: z.string(),
  entry: z
    .object({
      id: z.number().optional(),
      slug: z.string().optional(),
      locale: z.string().optional(),
    })
    .loose(),
})

export type StrapiWebhookPayload = z.infer<typeof StrapiWebhookSchema>
