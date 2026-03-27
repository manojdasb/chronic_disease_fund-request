"use client"

import { createContext, useContext, useState, type ReactNode } from "react"
import type { PatientData } from "./patient-registration-form"
import type { MedicalData } from "./medical-details-form"
import type { UploadedFile } from "./document-upload"
import type { VerificationStatus } from "./status-display"

export interface PatientApplication {
  id: string
  patientData: PatientData
  medicalData: MedicalData
  documents: UploadedFile[]
  status: VerificationStatus
  submittedAt: Date
  rejectionReason?: string
}

interface PatientContextType {
  applications: PatientApplication[]
  addApplication: (patientData: PatientData, medicalData: MedicalData, documents: UploadedFile[]) => string
  updateApplicationStatus: (id: string, status: VerificationStatus, rejectionReason?: string) => void
  getApplicationsByDoctor: (doctorName: string) => PatientApplication[]
  getApplicationById: (id: string) => PatientApplication | undefined
  getApplicationsByPhone: (phone: string) => PatientApplication[]
}

const PatientContext = createContext<PatientContextType | undefined>(undefined)

export function PatientProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<PatientApplication[]>([])

  const addApplication = (
    patientData: PatientData,
    medicalData: MedicalData,
    documents: UploadedFile[]
  ): string => {
    const id = `APP-${Date.now()}-${Math.random().toString(36).substring(7)}`
    const newApplication: PatientApplication = {
      id,
      patientData,
      medicalData,
      documents,
      status: "pending",
      submittedAt: new Date(),
    }
    setApplications((prev) => [...prev, newApplication])
    return id
  }

  const updateApplicationStatus = (
    id: string,
    status: VerificationStatus,
    rejectionReason?: string
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === id
          ? { ...app, status, ...(rejectionReason ? { rejectionReason } : {}) }
          : app
      )
    )
  }

  const getApplicationsByDoctor = (doctorName: string): PatientApplication[] => {
    return applications.filter(
      (app) => app.medicalData.doctorName.toLowerCase() === doctorName.toLowerCase()
    )
  }

  const getApplicationById = (id: string): PatientApplication | undefined => {
    return applications.find((app) => app.id === id)
  }

  const getApplicationsByPhone = (phone: string): PatientApplication[] => {
    const cleanPhone = phone.replace(/\D/g, "")
    return applications.filter(
      (app) => app.patientData.phone.replace(/\D/g, "") === cleanPhone
    )
  }

  return (
    <PatientContext.Provider
      value={{
        applications,
        addApplication,
        updateApplicationStatus,
        getApplicationsByDoctor,
        getApplicationById,
        getApplicationsByPhone,
      }}
    >
      {children}
    </PatientContext.Provider>
  )
}

export function usePatientContext() {
  const context = useContext(PatientContext)
  if (context === undefined) {
    throw new Error("usePatientContext must be used within a PatientProvider")
  }
  return context
}
