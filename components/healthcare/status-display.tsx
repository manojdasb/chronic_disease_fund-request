"use client"

import { Clock, CheckCircle, XCircle, FileText, User, Stethoscope, Loader2, Building2, IndianRupee, Send } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import type { PatientData } from "./patient-registration-form"
import type { MedicalData } from "./medical-details-form"
import type { UploadedFile } from "./document-upload"

export type VerificationStatus = "pending" | "verified" | "rejected" | "government"

interface StatusDisplayProps {
  status: VerificationStatus
  patientData: PatientData
  medicalData: MedicalData
  documents: UploadedFile[]
  onReset: () => void
}

const statusConfig = {
  pending: {
    icon: Clock,
    title: "Pending Doctor Verification",
    description: "Your application is being reviewed by the medical team",
    bgColor: "bg-warning/10",
    iconColor: "text-warning",
    borderColor: "border-warning/30",
  },
  verified: {
    icon: CheckCircle,
    title: "Verified by Doctor",
    description: "Your application has been approved and forwarded to government authority",
    bgColor: "bg-success/10",
    iconColor: "text-success",
    borderColor: "border-success/30",
  },
  rejected: {
    icon: XCircle,
    title: "Application Rejected",
    description: "Please review your submitted documents and try again",
    bgColor: "bg-destructive/10",
    iconColor: "text-destructive",
    borderColor: "border-destructive/30",
  },
  government: {
    icon: Send,
    title: "Sent to Government for Funding",
    description: "Your case has been forwarded to government authority for financial assistance approval",
    bgColor: "bg-primary/10",
    iconColor: "text-primary",
    borderColor: "border-primary/30",
  },
}

export function StatusDisplay({ 
  status, 
  patientData, 
  medicalData, 
  documents, 
  onReset 
}: StatusDisplayProps) {
  const config = statusConfig[status]
  const StatusIcon = config.icon

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Main Status Card */}
      <Card className={`w-full shadow-sm border-2 ${config.borderColor}`}>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center">
            <div className={`flex h-16 w-16 items-center justify-center rounded-full ${config.bgColor}`}>
              {status === "pending" ? (
                <Loader2 className={`h-8 w-8 ${config.iconColor} animate-spin`} />
              ) : (
                <StatusIcon className={`h-8 w-8 ${config.iconColor}`} />
              )}
            </div>
            <h2 className="mt-4 text-xl font-semibold text-foreground">{config.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground max-w-md">{config.description}</p>
            
            <div className="mt-6 w-full max-w-md rounded-lg bg-muted/50 px-4 py-3">
              <p className="text-xs text-muted-foreground">Application Reference ID</p>
              <p className="font-mono text-sm font-medium text-foreground">
                GMAS-{Date.now().toString(36).toUpperCase()}
              </p>
            </div>

            {/* Government Support Highlight for Approved Cases */}
            {(status === "verified" || status === "government") && (
              <div className="mt-4 w-full max-w-md rounded-lg bg-success/10 border border-success/30 px-4 py-3">
                <div className="flex items-center justify-between">
                  <div className="text-left">
                    <p className="text-xs text-muted-foreground">Government Support (30%)</p>
                    <p className="text-lg font-bold text-success">
                      {formatCurrency(medicalData.governmentSupport)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Total Treatment Cost</p>
                    <p className="text-sm font-medium text-foreground">
                      {formatCurrency(parseFloat(medicalData.treatmentCost))}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Status Progress */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Application Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { key: "submitted", label: "Application Submitted", complete: true },
              { key: "pending", label: "Doctor Verification", complete: status !== "pending" },
              { key: "verified", label: "Doctor Approved", complete: status === "verified" || status === "government" },
              { key: "government", label: "Sent to Government", complete: status === "government" },
            ].map((step, index) => (
              <div key={step.key} className="flex items-center gap-3">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  step.complete ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground"
                }`}>
                  {step.complete ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <span className="text-sm">{index + 1}</span>
                  )}
                </div>
                <span className={`text-sm ${step.complete ? "text-foreground font-medium" : "text-muted-foreground"}`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Patient Information */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Patient Information</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Name</span>
              <span className="font-medium text-foreground">{patientData.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Age</span>
              <span className="font-medium text-foreground">{patientData.age} years</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Gender</span>
              <span className="font-medium capitalize text-foreground">{patientData.gender}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Phone</span>
              <span className="font-medium text-foreground">******{patientData.phone.slice(-4)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">BPL Card</span>
              <span className="font-medium text-foreground">{patientData.bplCardNumber}</span>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="h-4 w-4 text-primary" />
              <CardTitle className="text-base">Medical Details</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Disease</span>
              <span className="font-medium capitalize text-foreground">
                {medicalData.diseaseType.replace(/-/g, " ")}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hospital</span>
              <span className="font-medium text-foreground">{medicalData.hospitalName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Doctor</span>
              <span className="font-medium text-foreground">{medicalData.doctorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reg. ID</span>
              <span className="font-medium text-foreground">{medicalData.doctorRegId}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Details */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <IndianRupee className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Financial Details</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-muted/50 p-4 text-center">
              <p className="text-xs text-muted-foreground">Treatment Cost</p>
              <p className="text-lg font-bold text-foreground">
                {formatCurrency(parseFloat(medicalData.treatmentCost))}
              </p>
            </div>
            <div className="rounded-lg bg-success/10 p-4 text-center">
              <p className="text-xs text-muted-foreground">Government Support (30%)</p>
              <p className="text-lg font-bold text-success">
                {formatCurrency(medicalData.governmentSupport)}
              </p>
            </div>
            <div className="rounded-lg bg-muted/50 p-4 text-center">
              <p className="text-xs text-muted-foreground">Patient Contribution</p>
              <p className="text-lg font-bold text-foreground">
                {formatCurrency(parseFloat(medicalData.treatmentCost) - medicalData.governmentSupport)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Uploaded Documents */}
      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">Uploaded Documents</CardTitle>
          </div>
          <CardDescription>{documents.length} document(s) submitted</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2"
              >
                <FileText className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-foreground">{doc.name}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button variant="outline" onClick={onReset} className="w-full">
        Submit New Application
      </Button>
    </div>
  )
}
