import { paths } from "@/strapi-types/strapi-schema"

export type ArticlesGetResponse =
  paths["/articles"]["get"]["responses"]["200"]["content"]["application/json"]

export interface StrapiPagination {
  page: number
  pageSize: number
  pageCount: number
  total: number
}
