import { env } from "@/env"
import { RevalidateBlogWebhookResponse } from "@/features/blog/types"
import { revalidateBlogFromWebhook } from "@/features/blog/webhooks"
import { isValidSecret } from "@/lib/utils"
import { StrapiWebhookSchema } from "@/schemas/common.schema"
import { NextRequest, NextResponse } from "next/server"

const REVALIDATE_SECRET = env.REVALIDATE_SECRET

export async function POST(req: NextRequest): RevalidateBlogWebhookResponse {
  try {
    const secret = req.headers.get("x-webhook-secret")
    if (!isValidSecret(secret, REVALIDATE_SECRET)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const rawBody: unknown = await req.json()
    const parsed = StrapiWebhookSchema.safeParse(rawBody)

    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 })
    }
    const { model, entry, event } = parsed.data

    revalidateBlogFromWebhook({ model, entry, event })

    return NextResponse.json({
      success: true,
      data: { event, model, locale: entry.locale ?? null, slug: entry.slug ?? null },
    })
  } catch {
    // skipping resolveTypedError here unlike auth etc cuz this is not a UI action or ui facing something.
    // we only used strict typed error keys in user facing errors to feed next-intl safely without broken translation keys :D
    return NextResponse.json({ error: "Bad request" }, { status: 400 })
  }
}
