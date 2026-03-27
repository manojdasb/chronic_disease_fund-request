"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Header } from "@/components/healthcare/header"
import { PatientRegistrationForm, type PatientData } from "@/components/healthcare/patient-registration-form"
import { OtpVerification } from "@/components/healthcare/otp-verification"
import { MedicalDetailsForm, type MedicalData } from "@/components/healthcare/medical-details-form"
import { DocumentUpload, type UploadedFile } from "@/components/healthcare/document-upload"
import { StatusDisplay, type VerificationStatus } from "@/components/healthcare/status-display"
import { DoctorDashboard } from "@/components/healthcare/doctor-dashboard"
import { PatientStatusLookup } from "@/components/healthcare/patient-status-lookup"
import { usePatientContext } from "@/components/healthcare/patient-context"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

type Step = "registration" | "otp" | "medical" | "documents" | "status"

export default function HealthcarePage() {
  const [activeTab, setActiveTab] = useState<"patient" | "doctor">("patient")
  const [patientView, setPatientView] = useState<"lookup" | "application">("lookup")
  const [currentStep, setCurrentStep] = useState<Step>("registration")
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [patientData, setPatientData] = useState<PatientData | null>(null)
  const [medicalData, setMedicalData] = useState<MedicalData | null>(null)
  const [documents, setDocuments] = useState<UploadedFile[]>([])
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>("pending")
  const [applicationId, setApplicationId] = useState<string | null>(null)

  const { addApplication, updateApplicationStatus, getApplicationById } = usePatientContext()

  const simulateLoading = (callback: () => void, duration = 1500) => {
    setIsLoading(true)
    setTimeout(() => {
      setIsLoading(false)
      callback()
    }, duration)
  }

  const handlePatientRegistration = (data: PatientData) => {
    simulateLoading(() => {
      setPatientData(data)
      setCurrentStep("otp")
    })
  }

  const handleOtpVerification = () => {
    simulateLoading(() => {
      setCurrentStep("medical")
    })
  }

  const handleMedicalDetails = (data: MedicalData) => {
    simulateLoading(() => {
      setMedicalData(data)
      setCurrentStep("documents")
    })
  }

  const handleDocumentUpload = (files: UploadedFile[]) => {
    if (!patientData || !medicalData) return
    
    setIsSubmitting(true)
    setDocuments(files)
    
    // Add application to the shared context so doctor can see it
    const appId = addApplication(patientData, medicalData, files)
    setApplicationId(appId)
    
    // Simulate backend submission
    setTimeout(() => {
      setIsSubmitting(false)
      setCurrentStep("status")
    }, 2000)
  }

  // Sync status from context if application exists
  const getCurrentStatus = (): VerificationStatus => {
    if (applicationId) {
      const app = getApplicationById(applicationId)
      if (app) {
        return app.status
      }
    }
    return verificationStatus
  }

  const handleReset = () => {
    setCurrentStep("registration")
    setPatientData(null)
    setMedicalData(null)
    setDocuments([])
    setVerificationStatus("pending")
    setApplicationId(null)
    setPatientView("lookup")
  }

  const handleStartNewApplication = () => {
    setPatientView("application")
    setCurrentStep("registration")
  }

  const steps = [
    { key: "registration", label: "Registration" },
    { key: "otp", label: "Verification" },
    { key: "medical", label: "Medical Info" },
    { key: "documents", label: "Documents" },
    { key: "status", label: "Status" },
  ]

  const currentStepIndex = steps.findIndex((s) => s.key === currentStep)
  const currentStatus = getCurrentStatus()

  return (
    <div className="min-h-screen bg-background">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      
      <main className="container mx-auto px-4 py-8">
        {activeTab === "patient" ? (
          <div className="mx-auto max-w-xl">
            {/* Patient Status Lookup */}
            {patientView === "lookup" && (
              <PatientStatusLookup onNewApplication={handleStartNewApplication} />
            )}

            {/* Application Flow */}
            {patientView === "application" && (
              <>
                {/* Back to Status Check */}
                {currentStep === "registration" && (
                  <div className="mb-4">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setPatientView("lookup")}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                      Back to Status Check
                    </Button>
                  </div>
                )}

                {/* Progress Steps */}
                {currentStep !== "status" && (
                  <div className="mb-8">
                    <div className="flex items-center justify-between">
                      {steps.slice(0, 4).map((step, index) => (
                        <div key={step.key} className="flex items-center">
                          <div className="flex flex-col items-center">
                            <div
                              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                                index < currentStepIndex
                                  ? "bg-primary text-primary-foreground"
                                  : index === currentStepIndex
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted text-muted-foreground"
                              }`}
                            >
                              {index < currentStepIndex ? (
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                index + 1
                              )}
                            </div>
                            <span className={`mt-2 hidden text-xs sm:block ${
                              index <= currentStepIndex ? "text-primary font-medium" : "text-muted-foreground"
                            }`}>
                              {step.label}
                            </span>
                          </div>
                          {index < 3 && (
                            <div
                              className={`mx-2 h-0.5 w-8 sm:w-16 ${
                                index < currentStepIndex ? "bg-primary" : "bg-muted"
                              }`}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Submission Loading State */}
                {isSubmitting && (
                  <Card className="mb-6 border-primary/20 bg-primary/5 shadow-sm">
                    <CardContent className="flex items-center gap-4 py-4">
                      <Loader2 className="h-5 w-5 animate-spin text-primary" />
                      <div>
                        <p className="font-medium text-foreground">Submitting your application...</p>
                        <p className="text-sm text-muted-foreground">Application submitted for doctor verification</p>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Forms */}
                {currentStep === "registration" && (
                  <PatientRegistrationForm onSubmit={handlePatientRegistration} isLoading={isLoading} />
                )}

                {currentStep === "otp" && patientData && (
                  <OtpVerification
                    phone={patientData.phone}
                    onVerify={handleOtpVerification}
                    isLoading={isLoading}
                  />
                )}

                {currentStep === "medical" && (
                  <MedicalDetailsForm onSubmit={handleMedicalDetails} isLoading={isLoading} />
                )}

                {currentStep === "documents" && (
                  <DocumentUpload onSubmit={handleDocumentUpload} isLoading={isSubmitting} />
                )}

                {currentStep === "status" && patientData && medicalData && (
                  <StatusDisplay
                    status={currentStatus}
                    patientData={patientData}
                    medicalData={medicalData}
                    documents={documents}
                    onReset={handleReset}
                  />
                )}
              </>
            )}
          </div>
        ) : (
          <DoctorDashboard />
        )}
      </main>
    </div>
  )
}
