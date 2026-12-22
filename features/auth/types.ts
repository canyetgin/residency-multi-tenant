import type { OTPErrorCode } from "@/lib/otp-cookie"
import type { AUTH_ACTION_ERROR_CODES } from "./constants"

export type AuthActionErrorCode = (typeof AUTH_ACTION_ERROR_CODES)[number]

export type AuthActionResponse = Promise<{
  error: AuthActionErrorCode
}>

export type OTPResendActionResponse = Promise<
  | {
      success: true
      expiresAt: number
    }
  | {
      success: false
      error: OTPErrorCode
    }
>

export type OTPResetSessionActionResponse = Promise<{
  error: OTPErrorCode
}>

export type OTPVerifyActionResponse = Promise<{
  error: OTPErrorCode
}>

export type GetOTPStateQueryResponse = Promise<{
  expiresAt: number
  remainingSeconds: number
} | null>

export type OTPFormProps = {
  expiresAt: number
  initialCountdown: number
  formPatternAsString: string
}
