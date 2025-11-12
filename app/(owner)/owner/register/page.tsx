"use client"

import type React from "react"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useMutation } from "@tanstack/react-query"
import { Building2, Mail, Lock, User, Phone, ArrowRight, CheckCircle2, Zap, Shield, TrendingUp } from "lucide-react"

const API_URL = "https://learn.smktelkom-mlg.sch.id/kos/api/register"

async function registerOwner(payload: { name: string; email: string; phone: string; password: string; role: string }) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", makerID: "1" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || "Register failed")
  }
  return res.json()
}

export default function OwnerRegisterPage() {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", password: "" })
  const router = useRouter()

  const mutation = useMutation({
    mutationFn: (data: { name: string; email: string; phone: string; password: string; role: string }) =>
      registerOwner(data),
    onSuccess: () => {
      // ⚠️ PENTING: Clear semua data lama saat register sukses
      localStorage.clear()
      sessionStorage.clear()
      alert("✅ Registrasi berhasil! Silakan login dengan akun baru Anda.")
      router.push("/owner/login")
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutation.mutate({ ...formData, role: "owner" })
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left Side - Feature Showcase */}
      <div className="hidden lg:flex flex-1 bg-muted p-12 items-center justify-center">
        <div className="max-w-lg space-y-8">
          {/* Main Feature */}
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 border bg-background text-sm font-medium">
              <Zap className="h-3 w-3 text-primary" />
              Join 500+ successful owners
            </div>
            <h2 className="text-4xl font-bold tracking-tight">
              Mulai Bisnis Kos Digital Anda
            </h2>
            <p className="text-lg text-muted-foreground">
              Platform all-in-one untuk mengelola properti kos dengan mudah, efisien, dan menguntungkan.
            </p>
          </div>

          {/* Benefits List */}
          <div className="space-y-4">
            <div className="flex gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Dashboard Analytics Lengkap</div>
                <div className="text-sm text-muted-foreground">
                  Pantau occupancy rate, revenue, dan booking trends dalam real-time
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Automated Booking System</div>
                <div className="text-sm text-muted-foreground">
                  Sistem booking otomatis dengan notifikasi instant dan payment tracking
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Multi-Property Management</div>
                <div className="text-sm text-muted-foreground">
                  Kelola multiple properti dari satu dashboard terpadu
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">Premium Support 24/7</div>
                <div className="text-sm text-muted-foreground">
                  Tim support siap membantu kapanpun Anda membutuhkan
                </div>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="pt-6 border-t space-y-4">
            <div className="text-sm font-medium text-muted-foreground">Dipercaya oleh:</div>
            <div className="grid grid-cols-3 gap-4">
              <div className="border bg-background p-4 text-center">
                <TrendingUp className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">500+</div>
                <div className="text-xs text-muted-foreground">Properties</div>
              </div>
              <div className="border bg-background p-4 text-center">
                <Shield className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">98%</div>
                <div className="text-xs text-muted-foreground">Satisfaction</div>
              </div>
              <div className="border bg-background p-4 text-center">
                <Building2 className="h-6 w-6 mx-auto mb-2 text-primary" />
                <div className="text-2xl font-bold">200+</div>
                <div className="text-xs text-muted-foreground">Owners</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form Section */}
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
              Register as Owner
            </Badge>

            <h1 className="text-3xl font-bold tracking-tight">
              Daftar Akun Owner
            </h1>
            <p className="text-muted-foreground">
              Mulai kelola properti kos Anda secara profesional
            </p>
          </div>

          {/* Register Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="name" className="text-sm font-medium">
                Nama Lengkap
              </label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="name"
                  type="text"
                  placeholder="John Doe"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="pl-10"
                  required
                />
              </div>
            </div>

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
              <label htmlFor="phone" className="text-sm font-medium">
                No. Telepon
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="08123456789"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
              <p className="text-xs text-muted-foreground">
                Minimal 8 karakter
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full"
              disabled={mutation.status === 'pending'}
            >
              {mutation.status === 'pending' ? (
                <>
                  <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                  Mendaftarkan...
                </>
              ) : (
                <>
                  Daftar Sekarang
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          {mutation.status === 'error' && (
            <div className="p-4 border border-destructive bg-destructive/10 text-destructive text-sm">
              <p>
                ⚠️ {(mutation.error as Error)?.message || "Terjadi kesalahan saat mendaftar."}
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
                Sudah punya akun?
              </span>
            </div>
          </div>

          {/* Login Link */}
          <div className="space-y-2">
            <Button variant="outline" className="w-full" asChild>
              <Link href="/owner/login">
                Masuk ke Dashboard
              </Link>
            </Button>
          </div>

          {/* Terms */}
          <p className="text-xs text-center text-muted-foreground">
            Dengan mendaftar, Anda menyetujui{" "}
            <Link href="#" className="underline hover:text-primary">
              Syarat & Ketentuan
            </Link>{" "}
            dan{" "}
            <Link href="#" className="underline hover:text-primary">
              Kebijakan Privasi
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
