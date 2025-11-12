"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useMutation } from "@tanstack/react-query"
import { Building2, Mail, Lock, ArrowRight, Shield, TrendingUp, Users, BarChart3 } from "lucide-react"

const API_URL = "https://learn.smktelkom-mlg.sch.id/kos/api/login"

async function loginOwner(payload: { email: string; password: string }) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      makerID: "1",
    },
    body: JSON.stringify(payload),
  })

  const text = await res.text()
  
  if (!res.ok) {
    try {
      const errorData = JSON.parse(text)
      throw errorData
    } catch {
      throw new Error(text || "Login failed")
    }
  }

  try {
    return JSON.parse(text)
  } catch {
    throw new Error("Invalid response format")
  }
}

export default function OwnerLoginPage() {
  const [formData, setFormData] = useState({ email: "", password: "" })
  const router = useRouter()

  const mutation = useMutation({
    mutationFn: (data: { email: string; password: string }) => loginOwner(data),
    onSuccess: (data) => {
      console.log("Owner login response:", data)
      
      // ⚠️ PENTING: Clear semua data lama terlebih dahulu
      localStorage.clear()
      sessionStorage.clear()
      
      const token = data.token || data.data?.token || data.access_token
      const user = data.user || data.data?.user || data.data

      const responseRole = user?.role || data.role || data.data?.role
      if (responseRole && responseRole !== "owner") {
        const actual = encodeURIComponent(responseRole)
        const expected = "owner"
        alert("Akun yang masuk bukan akun Owner. Anda akan diarahkan ke halaman penjelasan.")
        console.warn("Blocked cross-role login attempt:", { responseRole, data })
        router.push(`/role-mismatch?expected=${expected}&actual=${actual}`)
        return
      }

      // Simpan data baru setelah clear
      if (token) {
        localStorage.setItem("token", token)
        localStorage.setItem("authToken", token)
        console.log("✅ New token saved:", token)
      }

      localStorage.setItem("userRole", "owner")
      console.log("✅ User role saved: owner")

      if (user) {
        localStorage.setItem("currentUser", JSON.stringify(user))
        console.log("✅ New user saved:", user)
      }

      router.push("/owner/dashboard")
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate(formData)
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Side - Form Section */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          {/* Logo & Header */}
          <div className="space-y-2">
            <Link href="/" className="inline-flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight">KostKuwi</span>
                <span className="text-xs text-muted-foreground">Owner Dashboard</span>
              </div>
            </Link>

            <Badge variant="secondary" className="mb-4">
              Owner Portal
            </Badge>

            <h1 className="text-3xl font-bold tracking-tight">
              Masuk ke Dashboard
            </h1>
            <p className="text-muted-foreground">
              Kelola properti dan pantau performa bisnis kos Anda
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  placeholder="owner@kostkuwi.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={mutation.status === 'pending'}
            >
              {mutation.status === 'pending' ? (
                <>
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk ke Dashboard
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {mutation.status === 'error' && (
            <div className="p-4 border border-destructive bg-destructive/10 text-destructive text-sm">
              <p>
                ⚠️ {(mutation.error as Error)?.message || "Login gagal. Periksa email dan password Anda."}
              </p>
            </div>
          )}

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">
                Belum punya akun?
              </span>
            </div>
          </div>

          {/* Register Link */}
          <div className="space-y-2">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/owner/register">
                Daftar Sebagai Owner
              </Link>
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              <Link href="/auth/login" className="hover:text-primary transition-colors">
                Masuk sebagai Pengguna
              </Link>
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Feature Showcase */}
      <div className="hidden lg:flex flex-1 bg-muted p-12 items-center justify-center">
        <div className="max-w-lg space-y-8">
          {/* Main Feature */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 border bg-background text-sm font-medium">
              <Shield className="h-3 w-3" />
              Trusted by 500+ owners
            </div>
            <h2 className="text-4xl font-bold tracking-tight">
              Kelola Properti dengan Lebih Smart
            </h2>
            <p className="text-lg text-muted-foreground">
              Dashboard lengkap dengan analytics, manajemen booking, dan insights untuk mengoptimalkan bisnis kos Anda.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="border bg-background p-6 space-y-2">
              <div className="h-10 w-10 flex items-center justify-center bg-primary text-primary-foreground">
                <TrendingUp className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">Real-time Analytics</h3>
              <p className="text-sm text-muted-foreground">
                Pantau performa properti secara real-time
              </p>
            </div>

            <div className="border bg-background p-6 space-y-2">
              <div className="h-10 w-10 flex items-center justify-center bg-primary text-primary-foreground">
                <Users className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">Booking Management</h3>
              <p className="text-sm text-muted-foreground">
                Kelola semua booking dari satu tempat
              </p>
            </div>

            <div className="border bg-background p-6 space-y-2">
              <div className="h-10 w-10 flex items-center justify-center bg-primary text-primary-foreground">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">Revenue Insights</h3>
              <p className="text-sm text-muted-foreground">
                Analisis pendapatan dan optimasi harga
              </p>
            </div>

            <div className="border bg-background p-6 space-y-2">
              <div className="h-10 w-10 flex items-center justify-center bg-primary text-primary-foreground">
                <Shield className="h-5 w-5" />
              </div>
              <h3 className="font-semibold">Secure & Reliable</h3>
              <p className="text-sm text-muted-foreground">
                Data terenkripsi dan backup otomatis
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-8 pt-4 border-t">
            <div>
              <div className="text-3xl font-bold">98%</div>
              <div className="text-sm text-muted-foreground">Owner Satisfaction</div>
            </div>
            <div>
              <div className="text-3xl font-bold">24/7</div>
              <div className="text-sm text-muted-foreground">Support Available</div>
            </div>
            <div>
              <div className="text-3xl font-bold">500+</div>
              <div className="text-sm text-muted-foreground">Active Properties</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
