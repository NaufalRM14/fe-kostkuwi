"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Home, Search, Calendar, User, LogOut, MapPin, Filter, Loader2, Building2, Menu, X } from "lucide-react"
import { fetchKosList, getKosImageUrl } from "@/lib/api/kos-api"
import Image from "next/image"

export default function HomePage() {
  const router = useRouter()
  const [genderFilter, setGenderFilter] = useState<"all" | "male" | "female" | "mix">("all")
  const [searchQuery, setSearchQuery] = useState("")
  const [currentUser, setCurrentUser] = useState<any>({ name: "User" })
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Load current user from localStorage on client side only
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const userStr = localStorage.getItem("currentUser")
        if (userStr) {
          const user = JSON.parse(userStr)
          setCurrentUser(user)
        }
      } catch (error) {
        console.error('Error loading user:', error)
      }
    }
  }, [])

  // Fetch kos list from API
  const { data: kosList = [], isLoading, error } = useQuery({
    queryKey: ['kos-list', searchQuery],
    queryFn: () => fetchKosList(searchQuery),
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  })

  // Filter by gender
  const filteredKos = genderFilter === "all" 
    ? kosList 
    : kosList.filter((k) => k.gender === genderFilter)

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("authToken")
    localStorage.removeItem("userRole")
    localStorage.removeItem("currentUser")
    router.push("/auth/login")
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation Bar - Modern Minimalist */}
      <nav className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold tracking-tight">KostKuwi</span>
                <span className="text-xs text-muted-foreground">Rumah Keduamu</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-6">
              <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link href="/" className="text-sm font-medium text-primary">
                Cari Kos
              </Link>
              <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                Booking
              </Link>
              <Link href="/profile" className="text-sm font-medium hover:text-primary transition-colors">
                Profile
              </Link>
            </div>

            {/* User Menu */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-3 border-l pl-4">
                <div className="flex h-8 w-8 items-center justify-center bg-primary text-primary-foreground text-sm font-semibold">
                  {currentUser.name ? getInitials(currentUser.name) : "U"}
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-medium">{currentUser.name || "User"}</span>
                  <span className="text-xs text-muted-foreground">Pencari Kos</span>
                </div>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t">
              <div className="flex flex-col gap-4">
                <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                  Dashboard
                </Link>
                <Link href="/" className="text-sm font-medium text-primary">
                  Cari Kos
                </Link>
                <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">
                  Booking
                </Link>
                <Link href="/profile" className="text-sm font-medium hover:text-primary transition-colors">
                  Profile
                </Link>
                <div className="pt-4 border-t">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex h-10 w-10 items-center justify-center bg-primary text-primary-foreground font-semibold">
                      {currentUser.name ? getInitials(currentUser.name) : "U"}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{currentUser.name || "User"}</span>
                      <span className="text-xs text-muted-foreground">Pencari Kos</span>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section - Minimalist & Clean */}
      <section className="border-b bg-muted/30">
        <div className="container mx-auto px-4 py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <Badge className="mb-6" variant="secondary">
              Platform Pencarian Kos Terpercaya
            </Badge>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
              Temukan Rumah Keduamu di <span className="text-primary">KostKuwi</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8">
              Cari dan pesan kos impianmu dengan mudah, aman, dan terpercaya
            </p>

            {/* Search Bar */}
            <div className="flex gap-2 max-w-2xl mx-auto">
              <Input 
                placeholder="Cari lokasi atau nama kos..." 
                className="h-12"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button size="lg" className="h-12">
                <Search className="h-4 w-4 mr-2" />
                Cari
              </Button>
            </div>

            {/* Stats - Bento Style */}
            <div className="grid grid-cols-3 gap-4 mt-12 max-w-2xl mx-auto">
              <Card className="p-4 text-center">
                <div className="text-3xl font-bold text-primary">{kosList.length}+</div>
                <div className="text-sm text-muted-foreground mt-1">Kos Tersedia</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-3xl font-bold text-primary">1K+</div>
                <div className="text-sm text-muted-foreground mt-1">Pengguna</div>
              </Card>
              <Card className="p-4 text-center">
                <div className="text-3xl font-bold text-primary">4.8★</div>
                <div className="text-sm text-muted-foreground mt-1">Rating</div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Section */}
      <section className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filter:</span>
              <div className="flex gap-2">
                {(["all", "male", "female", "mix"] as const).map((type) => (
                  <Button
                    key={type}
                    variant={genderFilter === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setGenderFilter(type)}
                  >
                    {type === "all" ? "Semua" : type === "male" ? "Putra" : type === "female" ? "Putri" : "Campur"}
                  </Button>
                ))}
              </div>
            </div>
            <div className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{filteredKos.length}</span> kos ditemukan
            </div>
          </div>
        </div>
      </section>

      {/* Kos List - Modern Grid */}
      <section className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Memuat daftar kos...</p>
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-xl font-semibold mb-2">Gagal memuat data</p>
            <p className="text-muted-foreground mb-6">{error instanceof Error ? error.message : 'Terjadi kesalahan'}</p>
            <Button onClick={() => window.location.reload()}>
              Coba Lagi
            </Button>
          </div>
        ) : filteredKos.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-xl font-semibold mb-4">Tidak ada kos yang ditemukan</p>
            {genderFilter !== "all" && (
              <Button variant="outline" onClick={() => setGenderFilter("all")}>
                Tampilkan Semua
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredKos.map((kos) => {
              // Get first image with proper URL construction
              let imageUrl = "/placeholder.svg"
              
              if (kos.kos_image && kos.kos_image.length > 0) {
                imageUrl = getKosImageUrl(kos.kos_image[0])
              } else if (kos.image) {
                if (kos.image.startsWith('http')) {
                  imageUrl = kos.image
                } else {
                  const cleanImage = kos.image.startsWith('/') ? kos.image.slice(1) : kos.image
                  imageUrl = kos.image.startsWith('storage/') 
                    ? `https://learn.smktelkom-mlg.sch.id/kos/${cleanImage}`
                    : `https://learn.smktelkom-mlg.sch.id/kos/storage/${cleanImage}`
                }
              }
              
              return (
                <Link key={kos.id} href={`/kos/${kos.id}`}>
                  <Card className="overflow-hidden hover:border-primary transition-colors cursor-pointer group">
                    <div className="aspect-[4/3] relative bg-muted overflow-hidden">
                      {imageUrl !== "/placeholder.svg" ? (
                        <img
                          src={imageUrl} 
                          alt={kos.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          onError={(e) => {
                            const currentSrc = e.currentTarget.src
                            if (currentSrc.includes('/storage/')) {
                              e.currentTarget.src = currentSrc.replace('/storage/', '/')
                            } else if (!currentSrc.includes('placeholder')) {
                              e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300'%3E%3Crect fill='%23e5e7eb' width='400' height='300'/%3E%3Ctext fill='%239ca3af' font-family='sans-serif' font-size='24' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3ENo Image%3C/text%3E%3C/svg%3E"
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                          <Home className="h-12 w-12" />
                        </div>
                      )}
                      <div className="absolute top-3 right-3">
                        <Badge variant="secondary">
                          {kos.gender === "male" ? "Putra" : kos.gender === "female" ? "Putri" : "Campur"}
                        </Badge>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                        {kos.name}
                      </h3>
                      <div className="flex items-start gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{kos.address}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-2xl font-bold text-primary">
                            Rp {typeof kos.price_per_month === 'string' 
                              ? parseInt(kos.price_per_month).toLocaleString("id-ID") 
                              : kos.price_per_month.toLocaleString("id-ID")}
                          </div>
                          <div className="text-xs text-muted-foreground">/bulan</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </section>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center bg-primary text-primary-foreground">
                <Building2 className="h-4 w-4" />
              </div>
              <span className="font-bold">KostKuwi</span>
            </div>
            <div className="text-sm text-muted-foreground">
              © 2025 KostKuwi. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
