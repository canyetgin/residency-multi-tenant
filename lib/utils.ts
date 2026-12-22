import { timingSafeEqual } from "crypto"

export { cn } from "cn"

export const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export const isValidSecret = (headerSecret: string | null, expectedSecret: string): boolean => {
  if (!headerSecret) return false
  const a = Buffer.from(headerSecret)
  const b = Buffer.from(expectedSecret)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
