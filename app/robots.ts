import { env } from "@/env"
import type { MetadataRoute } from "next"

export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard/", "/auth/"] }],
    sitemap: [`${env.HOST_NAME}/sitemap.xml`],
  }
}
