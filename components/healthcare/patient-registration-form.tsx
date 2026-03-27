"use client"

import { useState } from "react"
import { User, Phone, CreditCard, MapPin, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

interface PatientRegistrationFormProps {
  onSubmit: (data: PatientData) => void
  isLoading: boolean
}

export interface PatientData {
  fullName: string
  age: string
  gender: string
  phone: string
  aadhaarId: string
  bplCardNumber: string
  address: string
}

export function PatientRegistrationForm({ onSubmit, isLoading }: PatientRegistrationFormProps) {
  const [formData, setFormData] = useState<PatientData>({
    fullName: "",
    age: "",
    gender: "",
    phone: "",
    aadhaarId: "",
    bplCardNumber: "",
    address: "",
  })
  const [errors, setErrors] = useState<Partial<PatientData>>({})

  const validateForm = () => {
    const newErrors: Partial<PatientData> = {}
    
    if (!formData.fullName.trim()) {
      newErrors.fullName = "Name is required"
    }
    if (!formData.age || parseInt(formData.age) < 1 || parseInt(formData.age) > 120) {
      newErrors.age = "Please enter a valid age"
    }
    if (!formData.gender) {
      newErrors.gender = "Please select gender"
    }
    if (!formData.phone || !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = "Please enter a valid 10-digit phone number"
    }
    if (!formData.aadhaarId || !/^\d{12}$/.test(formData.aadhaarId)) {
      newErrors.aadhaarId = "Please enter a valid 12-digit Aadhaar ID"
    }
    if (!formData.bplCardNumber.trim()) {
      newErrors.bplCardNumber = "BPL Card Number is required for eligibility"
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onSubmit(formData)
    }
  }

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <User className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Patient Registration</CardTitle>
            <CardDescription>Government Medical Assistance Program</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 rounded-lg bg-primary/5 border border-primary/20 p-3">
          <p className="text-sm text-primary font-medium">
            Eligible BPL card holders receive 30% government financial support for chronic disease treatment
          </p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name <span className="text-destructive">*</span></Label>
            <Input
              id="fullName"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className={errors.fullName ? "border-destructive" : ""}
            />
            {errors.fullName && <p className="text-sm text-destructive">{errors.fullName}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="age">Age <span className="text-destructive">*</span></Label>
              <Input
                id="age"
                type="number"
                placeholder="Age"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className={errors.age ? "border-destructive" : ""}
              />
              {errors.age && <p className="text-sm text-destructive">{errors.age}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender">Gender <span className="text-destructive">*</span></Label>
              <Select
                value={formData.gender}
                onValueChange={(value) => setFormData({ ...formData, gender: value })}
              >
                <SelectTrigger className={errors.gender ? "border-destructive" : ""}>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
              {errors.gender && <p className="text-sm text-destructive">{errors.gender}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number <span className="text-destructive">*</span></Label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="phone"
                type="tel"
                placeholder="10-digit phone number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })}
                className={`pl-10 ${errors.phone ? "border-destructive" : ""}`}
              />
            </div>
            {errors.phone && <p className="text-sm text-destructive">{errors.phone}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="aadhaarId">Aadhaar / ABHA ID <span className="text-destructive">*</span></Label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="aadhaarId"
                placeholder="12-digit Aadhaar number"
                value={formData.aadhaarId}
                onChange={(e) => setFormData({ ...formData, aadhaarId: e.target.value.replace(/\D/g, "").slice(0, 12) })}
                className={`pl-10 ${errors.aadhaarId ? "border-destructive" : ""}`}
              />
            </div>
            {errors.aadhaarId && <p className="text-sm text-destructive">{errors.aadhaarId}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="bplCardNumber">BPL Card Number <span className="text-destructive">*</span></Label>
            <div className="relative">
              <CreditCard className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="bplCardNumber"
                placeholder="Enter BPL Card Number"
                value={formData.bplCardNumber}
                onChange={(e) => setFormData({ ...formData, bplCardNumber: e.target.value })}
                className={`pl-10 ${errors.bplCardNumber ? "border-destructive" : ""}`}
              />
            </div>
            <p className="text-xs text-muted-foreground">Required for 30% government financial assistance</p>
            {errors.bplCardNumber && <p className="text-sm text-destructive">{errors.bplCardNumber}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address (Optional)</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Textarea
                id="address"
                placeholder="Enter your residential address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="pl-10 min-h-[80px] resize-none"
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              "Continue to OTP Verification"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
