"use client"

import { Heart, User, Stethoscope } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  activeTab: "patient" | "doctor"
  onTabChange: (tab: "patient" | "doctor") => void
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <Heart className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground leading-tight">GMAS</h1>
            <p className="text-xs text-muted-foreground">Government Medical Assistance</p>
          </div>
        </Link>
        
        <nav className="flex items-center gap-2">
          <Button
            variant={activeTab === "patient" ? "default" : "ghost"}
            size="sm"
            onClick={() => onTabChange("patient")}
            className="gap-2"
          >
            <User className="h-4 w-4" />
            <span className="hidden sm:inline">Patient Portal</span>
          </Button>
          <Button
            variant={activeTab === "doctor" ? "default" : "ghost"}
            size="sm"
            onClick={() => onTabChange("doctor")}
            className="gap-2"
          >
            <Stethoscope className="h-4 w-4" />
            <span className="hidden sm:inline">Doctor Dashboard</span>
          </Button>
        </nav>
      </div>
    </header>
  )
}
