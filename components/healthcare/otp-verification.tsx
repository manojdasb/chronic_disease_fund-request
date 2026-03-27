"use client"

import { useState, useRef, useEffect } from "react"
import { ShieldCheck, Loader2, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface OtpVerificationProps {
  phone: string
  onVerify: () => void
  isLoading: boolean
}

export function OtpVerification({ phone, onVerify, isLoading }: OtpVerificationProps) {
  const [otp, setOtp] = useState(["", "", "", "", "", ""])
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [resendTimer])

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value.slice(-1)
    setOtp(newOtp)
    setError("")

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)
    const newOtp = [...otp]
    pastedData.split("").forEach((char, index) => {
      if (index < 6) newOtp[index] = char
    })
    setOtp(newOtp)
  }

  const handleVerify = () => {
    const otpString = otp.join("")
    if (otpString.length !== 6) {
      setError("Please enter the complete 6-digit OTP")
      return
    }
    
    // Simulate verification (accept any 6-digit OTP for demo)
    if (otpString === "123456" || otpString.length === 6) {
      setSuccess(true)
      setTimeout(() => {
        onVerify()
      }, 1500)
    } else {
      setError("Invalid OTP. Please try again.")
    }
  }

  const handleResend = () => {
    setResendTimer(30)
    setOtp(["", "", "", "", "", ""])
    setError("")
    // Simulate OTP resend
  }

  const maskedPhone = phone ? `******${phone.slice(-4)}` : ""

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <ShieldCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">OTP Verification</CardTitle>
            <CardDescription>Enter the 6-digit code sent to {maskedPhone}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-center gap-2" onPaste={handlePaste}>
          {otp.map((digit, index) => (
            <Input
              key={index}
              ref={(el) => { inputRefs.current[index] = el }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className={`h-12 w-12 text-center text-lg font-semibold ${
                error ? "border-destructive" : success ? "border-success bg-success/10" : ""
              }`}
              disabled={success || isLoading}
            />
          ))}
        </div>

        {error && (
          <div className="flex items-center justify-center gap-2 text-destructive">
            <XCircle className="h-4 w-4" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="flex items-center justify-center gap-2 text-success">
            <CheckCircle className="h-4 w-4" />
            <p className="text-sm font-medium">OTP Verified Successfully!</p>
          </div>
        )}

        <Button 
          onClick={handleVerify} 
          className="w-full" 
          disabled={isLoading || success}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : success ? (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Verified
            </>
          ) : (
            "Verify OTP"
          )}
        </Button>

        <div className="text-center text-sm text-muted-foreground">
          {resendTimer > 0 ? (
            <p>Resend OTP in {resendTimer}s</p>
          ) : (
            <button
              onClick={handleResend}
              className="text-primary hover:underline"
              disabled={isLoading}
            >
              Resend OTP
            </button>
          )}
        </div>

        <p className="text-center text-xs text-muted-foreground">
          For demo purposes, enter any 6-digit code or use 123456
        </p>
      </CardContent>
    </Card>
  )
}
