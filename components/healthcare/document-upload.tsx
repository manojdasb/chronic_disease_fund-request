"use client"

import { useState, useRef } from "react"
import { Upload, FileText, Image, X, Loader2, CheckCircle, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface DocumentUploadProps {
  onSubmit: (files: UploadedFile[]) => void
  isLoading: boolean
}

export interface UploadedFile {
  id: string
  name: string
  size: number
  type: string
  category: DocumentCategory
  preview?: string
}

type DocumentCategory = "medical-reports" | "prescription" | "bpl-card" | "other"

const documentCategories: { key: DocumentCategory; label: string; required: boolean }[] = [
  { key: "medical-reports", label: "Medical Reports", required: true },
  { key: "prescription", label: "Prescription", required: true },
  { key: "bpl-card", label: "BPL Card Proof", required: true },
  { key: "other", label: "Other Documents", required: false },
]

export function DocumentUpload({ onSubmit, isLoading }: DocumentUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory>("medical-reports")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (fileList: FileList) => {
    const allowedTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"]
    const maxSize = 10 * 1024 * 1024 // 10MB

    setError("")
    
    Array.from(fileList).forEach((file) => {
      if (!allowedTypes.includes(file.type)) {
        setError("Only PDF and image files (JPEG, PNG, WebP) are allowed")
        return
      }
      if (file.size > maxSize) {
        setError("File size must be less than 10MB")
        return
      }

      const fileId = Math.random().toString(36).substring(7)

      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const uploadedFile: UploadedFile = {
            id: fileId,
            name: file.name,
            size: file.size,
            type: file.type,
            category: selectedCategory,
            preview: e.target?.result as string,
          }
          setFiles((prev) => [...prev, uploadedFile])
        }
        reader.readAsDataURL(file)
      } else {
        const uploadedFile: UploadedFile = {
          id: fileId,
          name: file.name,
          size: file.size,
          type: file.type,
          category: selectedCategory,
        }
        setFiles((prev) => [...prev, uploadedFile])
      }
    })
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id))
  }

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B"
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB"
    return (bytes / (1024 * 1024)).toFixed(1) + " MB"
  }

  const getCategoryLabel = (category: DocumentCategory) => {
    return documentCategories.find(c => c.key === category)?.label || category
  }

  const hasRequiredDocuments = () => {
    const requiredCategories = documentCategories.filter(c => c.required).map(c => c.key)
    return requiredCategories.every(cat => files.some(f => f.category === cat))
  }

  const getMissingDocuments = () => {
    const requiredCategories = documentCategories.filter(c => c.required)
    return requiredCategories.filter(cat => !files.some(f => f.category === cat.key))
  }

  const handleSubmit = () => {
    if (files.length === 0) {
      setError("Please upload at least one document")
      return
    }
    if (!hasRequiredDocuments()) {
      const missing = getMissingDocuments().map(c => c.label).join(", ")
      setError(`Please upload required documents: ${missing}`)
      return
    }
    onSubmit(files)
  }

  const groupedFiles = documentCategories.map(cat => ({
    ...cat,
    files: files.filter(f => f.category === cat.key)
  }))

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Upload className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-lg">Document Upload</CardTitle>
            <CardDescription>Upload required documents for verification</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Document Category Selection */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Select Document Type</label>
          <div className="flex flex-wrap gap-2">
            {documentCategories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  selectedCategory === cat.key
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {cat.label}
                {cat.required && <span className="ml-1 text-xs">*</span>}
              </button>
            ))}
          </div>
        </div>

        {/* Upload Area */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`cursor-pointer rounded-lg border-2 border-dashed p-8 text-center transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-border hover:border-primary/50 hover:bg-muted/50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleFiles(e.target.files)
                e.target.value = "" // Reset input to allow re-uploading same file
              }
            }}
            className="hidden"
          />
          <Upload className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium text-foreground">
            Drag and drop {getCategoryLabel(selectedCategory)} here
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            PDF, JPEG, PNG, WebP (max 10MB each)
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </div>
        )}

        {/* Required Documents Checklist */}
        <div className="rounded-lg bg-muted/50 p-4">
          <p className="text-sm font-medium text-foreground mb-3">Required Documents</p>
          <div className="space-y-2">
            {documentCategories.filter(c => c.required).map((cat) => {
              const hasDoc = files.some(f => f.category === cat.key)
              return (
                <div key={cat.key} className="flex items-center gap-2">
                  {hasDoc ? (
                    <CheckCircle className="h-4 w-4 text-success" />
                  ) : (
                    <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30" />
                  )}
                  <span className={`text-sm ${hasDoc ? "text-foreground" : "text-muted-foreground"}`}>
                    {cat.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Uploaded Files by Category */}
        {files.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-foreground">
              Uploaded Files ({files.length})
            </p>
            {groupedFiles.filter(g => g.files.length > 0).map((group) => (
              <div key={group.key} className="space-y-2">
                <Badge variant="outline" className="text-xs">
                  {group.label}
                </Badge>
                <div className="space-y-2">
                  {group.files.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center gap-3 rounded-lg border border-border bg-card p-3"
                    >
                      {file.preview ? (
                        <img
                          src={file.preview}
                          alt={file.name}
                          className="h-12 w-12 rounded object-cover"
                        />
                      ) : file.type === "application/pdf" ? (
                        <div className="flex h-12 w-12 items-center justify-center rounded bg-destructive/10">
                          <FileText className="h-6 w-6 text-destructive" />
                        </div>
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded bg-primary/10">
                          <Image className="h-6 w-6 text-primary" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {file.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={(e) => {
                          e.stopPropagation()
                          removeFile(file.id)
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        <Button onClick={handleSubmit} className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <CheckCircle className="mr-2 h-4 w-4" />
              Submit Application
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
