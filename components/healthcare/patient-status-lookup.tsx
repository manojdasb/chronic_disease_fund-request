"use client"

import { useState } from "react"
import { Search, Phone, FileText, Clock, CheckCircle, XCircle, SendHorizontal, ArrowLeft, IndianRupee } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { usePatientContext, type PatientApplication } from "./patient-context"
import type { VerificationStatus } from "./status-display"

interface PatientStatusLookupProps {
  onNewApplication: () => void
}

export function PatientStatusLookup({ onNewApplication }: PatientStatusLookupProps) {
  const [phone, setPhone] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<PatientApplication[] | null>(null)
  const [error, setError] = useState("")

  const { getApplicationsByPhone } = usePatientContext()

  const handleSearch = () => {
    if (!phone.trim()) {
      setError("Please enter your phone number")
      return
    }
    if (phone.replace(/\D/g, "").length < 10) {
      setError("Please enter a valid 10-digit phone number")
      return
    }

    setError("")
    setIsSearching(true)

    // Simulate search delay
    setTimeout(() => {
      const results = getApplicationsByPhone(phone)
      setSearchResults(results)
      setIsSearching(false)
    }, 800)
  }

  const getStatusConfig = (status: VerificationStatus) => {
    switch (status) {
      case "pending":
        return {
          icon: Clock,
          color: "bg-warning/10 text-warning-foreground border-warning/30",
          iconColor: "text-warning",
          label: "Under Review",
        }
      case "verified":
        return {
          icon: CheckCircle,
          color: "bg-success/10 text-success border-success/30",
          iconColor: "text-success",
          label: "Approved",
        }
      case "rejected":
        return {
          icon: XCircle,
          color: "bg-destructive/10 text-destructive border-destructive/30",
          iconColor: "text-destructive",
          label: "Rejected",
        }
      case "government":
        return {
          icon: SendHorizontal,
          color: "bg-primary/10 text-primary border-primary/30",
          iconColor: "text-primary",
          label: "Sent to Government",
        }
    }
  }

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  return (
    <div className="space-y-6">
      {/* Search Card */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Search className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg text-foreground">Check Application Status</CardTitle>
              <CardDescription>Enter your registered phone number to view your applications</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="phone"
                    placeholder="Enter your 10-digit phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={`pl-10 ${error ? "border-destructive" : ""}`}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  />
                </div>
                <Button onClick={handleSearch} disabled={isSearching}>
                  {isSearching ? "Searching..." : "Search"}
                </Button>
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </div>

            <div className="flex items-center justify-between border-t pt-4">
              <p className="text-sm text-muted-foreground">New patient?</p>
              <Button variant="outline" onClick={onNewApplication}>
                Apply for Assistance
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Results */}
      {searchResults !== null && (
        <div className="space-y-4">
          {searchResults.length === 0 ? (
            <Card className="shadow-sm">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="mt-4 font-medium text-foreground">No Applications Found</h3>
                <p className="mt-1 text-center text-sm text-muted-foreground">
                  No applications found for this phone number. Would you like to apply?
                </p>
                <Button className="mt-4" onClick={onNewApplication}>
                  Start New Application
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-foreground">
                  Found {searchResults.length} application{searchResults.length > 1 ? "s" : ""}
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setSearchResults(null)}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  New Search
                </Button>
              </div>

              {searchResults.map((app) => {
                const statusConfig = getStatusConfig(app.status)
                const StatusIcon = statusConfig.icon
                const treatmentCost = parseFloat(app.medicalData.treatmentCost) || 0
                const governmentSupport = treatmentCost * 0.3

                return (
                  <Card key={app.id} className="shadow-sm">
                    <CardContent className="p-6">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-foreground">{app.patientData.fullName}</h4>
                            <Badge variant="outline" className={statusConfig.color}>
                              <StatusIcon className={`mr-1 h-3 w-3 ${statusConfig.iconColor}`} />
                              {statusConfig.label}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">Application ID: {app.id}</p>
                          <p className="text-sm text-muted-foreground">
                            Submitted: {formatDate(app.submittedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-4 border-t pt-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-foreground">Medical Details</p>
                          <div className="space-y-1 text-sm text-muted-foreground">
                            <p>Disease: {app.medicalData.diseaseType}</p>
                            <p>Hospital: {app.medicalData.hospitalName}</p>
                            <p>Doctor: {app.medicalData.doctorName}</p>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <p className="text-sm font-medium text-foreground">Financial Details</p>
                          <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Treatment Cost:</span>
                              <span className="font-medium text-foreground">{formatCurrency(treatmentCost)}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Govt. Support (30%):</span>
                              <span className="font-medium text-success">{formatCurrency(governmentSupport)}</span>
                            </div>
                            <div className="flex justify-between border-t pt-1">
                              <span className="text-muted-foreground">Your Contribution:</span>
                              <span className="font-medium text-foreground">{formatCurrency(treatmentCost - governmentSupport)}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {app.status === "rejected" && app.rejectionReason && (
                        <div className="mt-4 rounded-lg bg-destructive/10 p-3">
                          <p className="text-sm font-medium text-destructive">Rejection Reason:</p>
                          <p className="text-sm text-destructive/80">{app.rejectionReason}</p>
                        </div>
                      )}

                      {app.status === "government" && (
                        <div className="mt-4 rounded-lg bg-primary/10 p-3">
                          <p className="text-sm font-medium text-primary">Status Update</p>
                          <p className="text-sm text-primary/80">
                            Your application has been verified by the doctor and sent to the government for funding approval.
                          </p>
                        </div>
                      )}

                      {app.status === "verified" && (
                        <div className="mt-4 rounded-lg bg-success/10 p-3">
                          <p className="text-sm font-medium text-success">Congratulations!</p>
                          <p className="text-sm text-success/80">
                            Your application has been approved. You will receive {formatCurrency(governmentSupport)} government support.
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </>
          )}
        </div>
      )}
    </div>
  )
}
