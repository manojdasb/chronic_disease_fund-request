"use client"

import { useState, useEffect } from "react"
import { 
  User, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Eye,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  IndianRupee,
  Send,
  Building2,
  LogIn,
  LogOut,
  Stethoscope
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { usePatientContext, type PatientApplication } from "./patient-context"
import type { VerificationStatus } from "./status-display"

const statusBadgeConfig = {
  pending: { variant: "outline" as const, className: "border-warning text-warning bg-warning/10" },
  verified: { variant: "outline" as const, className: "border-success text-success bg-success/10" },
  rejected: { variant: "outline" as const, className: "border-destructive text-destructive bg-destructive/10" },
  government: { variant: "outline" as const, className: "border-primary text-primary bg-primary/10" },
}

const statusLabels = {
  pending: "Pending Verification",
  verified: "Verified by Doctor",
  rejected: "Rejected",
  government: "Sent to Government",
}

// Available doctors for login simulation
const availableDoctors = [
  { name: "Dr. Sharma", regId: "MCI-12345", specialty: "Oncology" },
  { name: "Dr. Patel", regId: "MCI-67890", specialty: "Nephrology" },
  { name: "Dr. Gupta", regId: "MCI-11223", specialty: "Cardiology" },
  { name: "Dr. Reddy", regId: "MCI-33445", specialty: "Diabetology" },
  { name: "Dr. Singh", regId: "MCI-55667", specialty: "Neurology" },
  { name: "Dr. Kumar", regId: "MCI-77889", specialty: "Pulmonology" },
]

export function DoctorDashboard() {
  const { applications, updateApplicationStatus } = usePatientContext()
  const [loggedInDoctor, setLoggedInDoctor] = useState<typeof availableDoctors[0] | null>(null)
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>("")
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
  const [selectedApplicationId, setSelectedApplicationId] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")

  // Filter applications for the logged-in doctor
  const doctorApplications = loggedInDoctor
    ? applications.filter(
        (app) => app.medicalData.doctorName.toLowerCase() === loggedInDoctor.name.toLowerCase()
      )
    : []

  const handleDoctorLogin = () => {
    const doctor = availableDoctors.find((d) => d.regId === selectedDoctorId)
    if (doctor) {
      setLoggedInDoctor(doctor)
    }
  }

  const handleDoctorLogout = () => {
    setLoggedInDoctor(null)
    setSelectedDoctorId("")
  }

  const handleApprove = (applicationId: string) => {
    updateApplicationStatus(applicationId, "verified")
    // Simulate forwarding to government after approval
    setTimeout(() => {
      updateApplicationStatus(applicationId, "government")
    }, 2000)
  }

  const handleRejectClick = (applicationId: string) => {
    setSelectedApplicationId(applicationId)
    setRejectionReason("")
    setRejectDialogOpen(true)
  }

  const handleRejectConfirm = () => {
    if (selectedApplicationId) {
      updateApplicationStatus(
        selectedApplicationId,
        "rejected",
        rejectionReason || "Application rejected by verifying doctor"
      )
    }
    setRejectDialogOpen(false)
    setSelectedApplicationId(null)
    setRejectionReason("")
  }

  const filteredApplications = doctorApplications.filter((app) => {
    const matchesStatus = filterStatus === "all" || app.status === filterStatus
    const matchesSearch =
      app.patientData.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.patientData.bplCardNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.medicalData.hospitalName.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const getTimeAgo = (date: Date) => {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000)
    if (minutes < 60) return `${minutes}m ago`
    const hours = Math.floor(minutes / 60)
    if (hours < 24) return `${hours}h ago`
    return `${Math.floor(hours / 24)}d ago`
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const stats = {
    total: doctorApplications.length,
    pending: doctorApplications.filter((p) => p.status === "pending").length,
    verified: doctorApplications.filter((p) => p.status === "verified").length,
    government: doctorApplications.filter((p) => p.status === "government").length,
    rejected: doctorApplications.filter((p) => p.status === "rejected").length,
    totalSupport: doctorApplications
      .filter((p) => p.status === "verified" || p.status === "government")
      .reduce((acc, p) => acc + p.medicalData.governmentSupport, 0),
  }

  // Doctor Login Screen
  if (!loggedInDoctor) {
    return (
      <div className="mx-auto max-w-md">
        <Card className="shadow-sm">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
              <Stethoscope className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-xl">Doctor Portal Login</CardTitle>
            <CardDescription>
              Select your profile to access patient applications assigned to you
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Select Doctor</Label>
              <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose your profile" />
                </SelectTrigger>
                <SelectContent>
                  {availableDoctors.map((doctor) => (
                    <SelectItem key={doctor.regId} value={doctor.regId}>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{doctor.name}</span>
                        <span className="text-muted-foreground">({doctor.specialty})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              className="w-full"
              onClick={handleDoctorLogin}
              disabled={!selectedDoctorId}
            >
              <LogIn className="mr-2 h-4 w-4" />
              Login to Dashboard
            </Button>
            <p className="text-xs text-center text-muted-foreground">
              Only applications where patients selected your name will appear here
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Doctor Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Stethoscope className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-foreground">{loggedInDoctor.name}</h2>
            <p className="text-sm text-muted-foreground">
              {loggedInDoctor.specialty} | {loggedInDoctor.regId}
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={handleDoctorLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <User className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Total Applications</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-warning/10">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.pending}</p>
                <p className="text-sm text-muted-foreground">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.verified}</p>
                <p className="text-sm text-muted-foreground">Verified</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Send className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.government}</p>
                <p className="text-sm text-muted-foreground">Sent to Govt</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="shadow-sm">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-success/10">
                <IndianRupee className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-xl font-bold text-success">{formatCurrency(stats.totalSupport)}</p>
                <p className="text-sm text-muted-foreground">Total Support</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">Patient Applications</CardTitle>
          <CardDescription>
            Review and verify patient submissions assigned to you for government assistance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, BPL card, or hospital..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Filter status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="verified">Verified</SelectItem>
                  <SelectItem value="government">Sent to Govt</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Patient List */}
      <div className="space-y-3">
        {filteredApplications.length === 0 ? (
          <Card className="shadow-sm">
            <CardContent className="py-12 text-center">
              <User className="mx-auto h-12 w-12 text-muted-foreground" />
              <p className="mt-4 text-lg font-medium text-foreground">No applications found</p>
              <p className="text-sm text-muted-foreground">
                {doctorApplications.length === 0
                  ? "No patients have selected you as their doctor yet"
                  : "Try adjusting your search or filter criteria"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredApplications.map((application) => (
            <Card key={application.id} className="shadow-sm overflow-hidden">
              <div
                className="flex cursor-pointer items-center justify-between p-4 hover:bg-muted/50"
                onClick={() => setExpandedId(expandedId === application.id ? null : application.id)}
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground">{application.patientData.fullName}</p>
                      <Badge
                        {...statusBadgeConfig[application.status]}
                        className={statusBadgeConfig[application.status].className}
                      >
                        {statusLabels[application.status]}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {application.medicalData.diseaseType.replace(/-/g, " ")} |{" "}
                      {formatCurrency(parseFloat(application.medicalData.treatmentCost))} |{" "}
                      {getTimeAgo(application.submittedAt)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="hidden sm:block text-right mr-2">
                    <p className="text-sm font-medium text-success">
                      {formatCurrency(application.medicalData.governmentSupport)}
                    </p>
                    <p className="text-xs text-muted-foreground">Govt Support</p>
                  </div>
                  {expandedId === application.id ? (
                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                  )}
                </div>
              </div>

              {expandedId === application.id && (
                <div className="border-t border-border bg-muted/30 p-4">
                  <div className="grid gap-6 md:grid-cols-3">
                    {/* Patient Details */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                        <User className="h-4 w-4" /> Patient Details
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Age</span>
                          <span className="text-foreground">{application.patientData.age} years</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Gender</span>
                          <span className="capitalize text-foreground">{application.patientData.gender}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Phone</span>
                          <span className="text-foreground">
                            ******{application.patientData.phone.slice(-4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">BPL Card</span>
                          <span className="text-foreground font-mono text-xs">
                            {application.patientData.bplCardNumber}
                          </span>
                        </div>
                        {application.patientData.address && (
                          <div className="pt-2 border-t border-border">
                            <span className="text-muted-foreground">Address</span>
                            <p className="text-foreground mt-1">{application.patientData.address}</p>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Medical & Financial Details */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                        <Building2 className="h-4 w-4" /> Medical Details
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Disease</span>
                          <span className="capitalize text-foreground">
                            {application.medicalData.diseaseType.replace(/-/g, " ")}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Hospital</span>
                          <span className="text-foreground">{application.medicalData.hospitalName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Doctor</span>
                          <span className="text-foreground">{application.medicalData.doctorName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Reg. ID</span>
                          <span className="text-foreground">{application.medicalData.doctorRegId}</span>
                        </div>
                        <div className="pt-2 border-t border-border">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Treatment Cost</span>
                            <span className="font-medium text-foreground">
                              {formatCurrency(parseFloat(application.medicalData.treatmentCost))}
                            </span>
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-muted-foreground">Govt Support (30%)</span>
                            <span className="font-medium text-success">
                              {formatCurrency(application.medicalData.governmentSupport)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Documents */}
                    <div className="space-y-3">
                      <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                        <FileText className="h-4 w-4" /> Documents
                      </h4>
                      <div className="space-y-2">
                        {application.documents.length === 0 ? (
                          <p className="text-sm text-muted-foreground">No documents uploaded</p>
                        ) : (
                          application.documents.map((doc, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between rounded-lg bg-card p-3"
                            >
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <div>
                                  <p className="text-sm text-foreground truncate max-w-[150px]">
                                    {doc.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground capitalize">
                                    {doc.category.replace(/-/g, " ")}
                                  </p>
                                </div>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          ))
                        )}
                      </div>

                      {/* Rejection reason if rejected */}
                      {application.status === "rejected" && application.rejectionReason && (
                        <div className="mt-3 rounded-lg bg-destructive/10 p-3">
                          <p className="text-xs font-medium text-destructive">Rejection Reason:</p>
                          <p className="text-sm text-foreground mt-1">{application.rejectionReason}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {application.status === "pending" && (
                    <div className="mt-6 flex gap-3 justify-end border-t border-border pt-4">
                      <Button variant="outline" onClick={() => handleRejectClick(application.id)}>
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                      <Button onClick={() => handleApprove(application.id)}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Verify & Forward to Govt
                      </Button>
                    </div>
                  )}

                  {application.status === "verified" && (
                    <div className="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4">
                      <Send className="h-4 w-4 text-primary animate-pulse" />
                      <span className="text-sm text-primary">Forwarding to Government...</span>
                    </div>
                  )}

                  {application.status === "government" && (
                    <div className="mt-6 flex items-center justify-end gap-2 border-t border-border pt-4">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="text-sm text-success">
                        Successfully forwarded to Government for funding
                      </span>
                    </div>
                  )}
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Reject Dialog */}
      <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Application</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this application. This will be shared with the
              patient.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rejectionReason">Rejection Reason (Optional)</Label>
              <Textarea
                id="rejectionReason"
                placeholder="Enter reason for rejection..."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleRejectConfirm}>
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
