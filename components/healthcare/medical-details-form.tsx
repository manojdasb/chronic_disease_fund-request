"use client"

import { useState, useEffect } from "react"
import { Stethoscope, Building2, UserCog, IndianRupee, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface MedicalDetailsFormProps {
  onSubmit: (data: MedicalData) => void
  isLoading: boolean
}

export interface MedicalData {
  diseaseType: string
  hospitalName: string
  doctorName: string
  doctorRegId: string
  treatmentCost: string
  governmentSupport: number
}

const chronicDiseaseTypes = [
  "Cancer / Oncology",
  "Heart Disease / Cardiology",
  "Kidney Disease / Nephrology",
  "Liver Disease / Hepatology",
  "Diabetes Complications",
  "Neurological Disorders",
  "Respiratory Diseases (COPD, Asthma)",
  "Blood Disorders (Thalassemia, Hemophilia)",
  "Autoimmune Diseases",
  "Chronic Pain Management",
  "Mental Health (Long-term)",
  "Other Chronic Condition"
]

export function MedicalDetailsForm({ onSubmit, isLoading }: MedicalDetailsFormProps) {
  const [formData, setFormData] = useState<MedicalData>({
    diseaseType: "",
    hospitalName: "",
    doctorName: "",
    doctorRegId: "",
    treatmentCost: "",
    governmentSupport: 0,
  })
  const [errors, setErrors] = useState<Partial<Record<keyof MedicalData, string>>>({})

  useEffect(() => {
    const cost = parseFloat(formData.treatmentCost) || 0
    setFormData(prev => ({
      ...prev,
      governmentSupport: Math.round(cost * 0.3)
    }))
  }, [formData.treatmentCost])

  const validateForm = () => {
    const newErrors: Partial<Record<keyof MedicalData, string>> = {}
    
    if (!formData.diseaseType) {
      newErrors.diseaseType = "Please select disease type"
    }
    if (!formData.hospitalName.trim()) {
      newErrors.hospitalName = "Hospital name is required"
    }
    if (!formData.doctorName.trim()) {
      newErrors.doctorName = "Doctor name is required"
    }
    if (!formData.doctorRegId.trim()) {
      newErrors.doctorRegId = "Doctor registration ID is required"
    }
    if (!formData.treatmentCost || parseFloat(formData.treatmentCost) <= 0) {
      newErrors.treatmentCost = "Please enter estimated treatment cost"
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Stethoscope className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Medical and Financial Details</CardTitle>
            <CardDescription>Treatment information for chronic disease assistance</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="diseaseType">Chronic Disease Type <span className="text-destructive">*</span></Label>
            <Select
              value={formData.diseaseType}
              onValueChange={(value) => setFormData({ ...formData, diseaseType: value })}
            >
              <SelectTrigger className={errors.diseaseType ? "border-destructive" : ""}>
                <SelectValue placeholder="Select chronic disease type" />
              </SelectTrigger>
              <SelectContent>
                {chronicDiseaseTypes.map((type) => (
                  <SelectItem key={type} value={type.toLowerCase().replace(/\s+/g, "-").replace(/[()\/,]/g, "")}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.diseaseType && <p className="text-sm text-destructive">{errors.diseaseType}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="hospitalName">Hospital Name <span className="text-destructive">*</span></Label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="hospitalName"
                placeholder="Enter hospital name"
                value={formData.hospitalName}
                onChange={(e) => setFormData({ ...formData, hospitalName: e.target.value })}
                className={`pl-10 ${errors.hospitalName ? "border-destructive" : ""}`}
              />
            </div>
            {errors.hospitalName && <p className="text-sm text-destructive">{errors.hospitalName}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="doctorName">Doctor Name <span className="text-destructive">*</span></Label>
            <div className="relative">
              <UserCog className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="doctorName"
                placeholder="Enter doctor's full name"
                value={formData.doctorName}
                onChange={(e) => setFormData({ ...formData, doctorName: e.target.value })}
                className={`pl-10 ${errors.doctorName ? "border-destructive" : ""}`}
              />
            </div>
            {errors.doctorName && <p className="text-sm text-destructive">{errors.doctorName}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="doctorRegId">Doctor Registration ID <span className="text-destructive">*</span></Label>
            <Input
              id="doctorRegId"
              placeholder="MCI/SMC Registration Number"
              value={formData.doctorRegId}
              onChange={(e) => setFormData({ ...formData, doctorRegId: e.target.value })}
              className={errors.doctorRegId ? "border-destructive" : ""}
            />
            {errors.doctorRegId && <p className="text-sm text-destructive">{errors.doctorRegId}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="treatmentCost">Estimated Treatment Cost <span className="text-destructive">*</span></Label>
            <div className="relative">
              <IndianRupee className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="treatmentCost"
                type="number"
                placeholder="Enter estimated cost in INR"
                value={formData.treatmentCost}
                onChange={(e) => setFormData({ ...formData, treatmentCost: e.target.value })}
                className={`pl-10 ${errors.treatmentCost ? "border-destructive" : ""}`}
              />
            </div>
            {errors.treatmentCost && <p className="text-sm text-destructive">{errors.treatmentCost}</p>}
          </div>

          {formData.treatmentCost && parseFloat(formData.treatmentCost) > 0 && (
            <div className="rounded-lg border-2 border-success/30 bg-success/5 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-foreground">Government Financial Support</p>
                  <p className="text-xs text-muted-foreground">30% of estimated treatment cost</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-success">
                    {formatCurrency(formData.governmentSupport)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total: {formatCurrency(parseFloat(formData.treatmentCost))}
                  </p>
                </div>
              </div>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Continue to Document Upload"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
