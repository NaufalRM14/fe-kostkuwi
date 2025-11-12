"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Home, Search, Calendar, User, LogOut, MapPin, Clock, 
  TrendingUp, Heart, Bell, Menu, X, ChevronRight,
  CheckCircle2, XCircle, AlertCircle, DollarSign,
  Building2, Star, ArrowRight, Eye, Filter, Download
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { getBookingHistory } from "@/lib/api/booking-api"
import { getKosImageUrl } from "@/lib/api/kos-api"

export default function SocietyDashboardPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState("all")

  useEffect(() => {
    try {
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("currentUser")
        if (raw) setCurrentUser(JSON.parse(raw))
      }
    } catch (err) {
      setCurrentUser(null)
    }
  }, [])

  // Fetch all bookings
  const { data: allBookings = [], isLoading: allLoading } = useQuery({
    queryKey: ["allBookings"],
    queryFn: () => getBookingHistory(),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  // Fetch by status
  const { data: pendingBookings = [] } = useQuery({
    queryKey: ["pendingBookings"],
    queryFn: () => getBookingHistory("pending"),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  const { data: acceptedBookings = [] } = useQuery({
    queryKey: ["acceptedBookings"],
    queryFn: () => getBookingHistory("accept"),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  const { data: rejectedBookings = [] } = useQuery({
    queryKey: ["rejectedBookings"],
    queryFn: () => getBookingHistory("reject"),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("authToken")
    localStorage.removeItem("userRole")
    localStorage.removeItem("currentUser")
    router.push("/auth/login")
  }

  // Calculate statistics
  const stats = useMemo(() => {
    const totalSpent = acceptedBookings.reduce((sum: number, b: any) => {
      const price = typeof b.price_per_month === 'string' ? parseInt(b.price_per_month) : (b.price_per_month || 0)
      return sum + price
    }, 0)

    const activeBookings = acceptedBookings.filter((b: any) => {
      const endDate = new Date(b.end_date)
      return endDate > new Date()
    })

    return {
      totalBookings: allBookings.length,
      pending: pendingBookings.length,
      accepted: acceptedBookings.length,
      rejected: rejectedBookings.length,
      totalSpent,
      activeBookings: activeBookings.length,
    }
  }, [allBookings, pendingBookings, acceptedBookings, rejectedBookings])

  // Filter bookings
  const filteredBookings = useMemo(() => {
    switch (selectedFilter) {
      case "pending": return pendingBookings
      case "accepted": return acceptedBookings
      case "rejected": return rejectedBookings
      default: return allBookings
    }
  }, [selectedFilter, allBookings, pendingBookings, acceptedBookings, rejectedBookings])

  const getInitials = (name: string) => {
    return name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "U"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-muted"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center bg-primary text-primary-foreground">
                <Building2 className="h-4 w-4" />
              </div>
              <span className="font-bold tracking-tight">KostKuwi</span>
            </Link>
          </div>

          {/* Search - Desktop */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Cari kos impianmu..." className="pl-10" />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              {stats.pending > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 bg-primary rounded-full" />
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
            {currentUser && (
              <Link href="/profile">
                <div className="flex items-center gap-2 p-2 hover:bg-muted">
                  <div className="h-8 w-8 bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                    {getInitials(currentUser.name)}
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium">{currentUser.name || "User"}</div>
                    <div className="text-xs text-muted-foreground">Member</div>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-background/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 border-r bg-background z-40
        transition-transform duration-200 lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <nav className="p-4 space-y-1">
          <Link href="/dashboard">
            <div className="flex items-center gap-3 px-3 py-2 bg-muted font-medium">
              <Home className="h-4 w-4" />
              Dashboard
            </div>
          </Link>
          <Link href="/">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <Search className="h-4 w-4" />
              Cari Kos
            </div>
          </Link>
          <Link href="/dashboard">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <Calendar className="h-4 w-4" />
              <span>Booking</span>
              {stats.pending > 0 && (
                <Badge variant="default" className="ml-auto">{stats.pending}</Badge>
              )}
            </div>
          </Link>
          <Link href="/profile">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <User className="h-4 w-4" />
              Profile
            </div>
          </Link>
        </nav>

        {/* Quick Stats in Sidebar */}
        <div className="p-4 border-t mt-4">
          <p className="text-xs font-medium text-muted-foreground mb-3">Quick Stats</p>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Booking</span>
              <span className="font-semibold">{stats.totalBookings}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Aktif</span>
              <span className="font-semibold text-primary">{stats.activeBookings}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Total Spent</span>
              <span className="font-semibold">Rp {(stats.totalSpent / 1000000).toFixed(1)}jt</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64 pt-16">
        <div className="p-6 space-y-6">
          {/* Welcome Section */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Selamat datang, {currentUser?.name || "User"}!
            </h1>
            <p className="text-muted-foreground">
              Kelola semua booking dan temukan kos impianmu
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-blue-500/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <Badge variant="outline">Total</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Booking</p>
                <p className="text-2xl font-bold">{stats.totalBookings}</p>
                <p className="text-xs text-muted-foreground mt-1">semua waktu</p>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-yellow-500/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <Badge variant="outline" className="bg-yellow-500/10">Pending</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Menunggu</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
                <p className="text-xs text-muted-foreground mt-1">butuh konfirmasi</p>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <Badge variant="outline" className="bg-green-500/10">Active</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Diterima</p>
                <p className="text-2xl font-bold text-green-600">{stats.accepted}</p>
                <p className="text-xs text-muted-foreground mt-1">{stats.activeBookings} sedang aktif</p>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="outline">Total</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pengeluaran</p>
                <p className="text-2xl font-bold">Rp {(stats.totalSpent / 1000000).toFixed(1)}jt</p>
                <p className="text-xs text-muted-foreground mt-1">dari booking aktif</p>
              </div>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid gap-4 md:grid-cols-3">
            <Link href="/" className="block">
              <Card className="p-6 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-primary/10 flex items-center justify-center">
                    <Search className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Cari Kos Baru</p>
                    <p className="text-sm text-muted-foreground">Temukan kos impianmu</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Card>
            </Link>

            <Link href="/profile" className="block">
              <Card className="p-6 hover:border-primary/50 transition-colors cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 bg-primary/10 flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold mb-1">Edit Profile</p>
                    <p className="text-sm text-muted-foreground">Kelola informasi Anda</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Card>
            </Link>

            <Card className="p-6 hover:border-primary/50 transition-colors cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-primary/10 flex items-center justify-center">
                  <Heart className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold mb-1">Kos Favorit</p>
                  <p className="text-sm text-muted-foreground">Lihat kos tersimpan</p>
                </div>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </Card>
          </div>

          {/* Bookings Section */}
          <Card>
            <div className="p-6 border-b">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg">Riwayat Booking</h3>
                  <p className="text-sm text-muted-foreground">Semua booking Anda</p>
                </div>
                <Button variant="outline" size="sm" className="gap-2">
                  <Download className="h-4 w-4" />
                  Export
                </Button>
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-2 flex-wrap">
                <Button 
                  variant={selectedFilter === "all" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("all")}
                >
                  Semua ({allBookings.length})
                </Button>
                <Button 
                  variant={selectedFilter === "pending" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("pending")}
                  className={selectedFilter === "pending" ? "" : ""}
                >
                  <Clock className="h-3 w-3 mr-1" />
                  Pending ({stats.pending})
                </Button>
                <Button 
                  variant={selectedFilter === "accepted" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("accepted")}
                >
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  Diterima ({stats.accepted})
                </Button>
                <Button 
                  variant={selectedFilter === "rejected" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedFilter("rejected")}
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Ditolak ({stats.rejected})
                </Button>
              </div>
            </div>

            <div className="p-6">
              {allLoading ? (
                <div className="py-12 text-center">
                  <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-muted-foreground">Memuat booking...</p>
                </div>
              ) : filteredBookings.length === 0 ? (
                <div className="py-12 text-center">
                  <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                  <p className="text-lg font-medium mb-2">
                    {selectedFilter === "all" ? "Belum ada booking" : `Tidak ada booking ${selectedFilter}`}
                  </p>
                  <p className="text-sm text-muted-foreground mb-4">
                    Mulai cari kos impianmu sekarang!
                  </p>
                  <Link href="/">
                    <Button className="gap-2">
                      <Search className="h-4 w-4" />
                      Cari Kos
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredBookings.map((booking: any) => {
                    let imageUrl = "/placeholder.svg"
                    if (booking.kos_image && booking.kos_image.length > 0) {
                      imageUrl = getKosImageUrl(booking.kos_image[0])
                    } else if (booking.image) {
                      if (booking.image.startsWith('http')) {
                        imageUrl = booking.image
                      } else {
                        const cleanImage = booking.image.startsWith('/') ? booking.image.slice(1) : booking.image
                        imageUrl = `https://learn.smktelkom-mlg.sch.id/kos/${cleanImage}`
                      }
                    }

                    const statusConfig = {
                      accept: { 
                        icon: CheckCircle2, 
                        label: "Diterima", 
                        color: "text-green-600",
                        bg: "bg-green-500/10",
                        badge: "default"
                      },
                      reject: { 
                        icon: XCircle, 
                        label: "Ditolak", 
                        color: "text-red-600",
                        bg: "bg-red-500/10",
                        badge: "secondary"
                      },
                      pending: { 
                        icon: Clock, 
                        label: "Menunggu", 
                        color: "text-yellow-600",
                        bg: "bg-yellow-500/10",
                        badge: "outline"
                      }
                    }

                    const status = statusConfig[booking.status as keyof typeof statusConfig] || statusConfig.pending
                    const StatusIcon = status.icon

                    return (
                      <Card key={booking.id_booking} className="overflow-hidden hover:border-primary/50 transition-colors">
                        <div className="flex flex-col md:flex-row">
                          {/* Image */}
                          <div className="md:w-48 aspect-video md:aspect-square relative overflow-hidden bg-muted">
                            <img
                              src={imageUrl}
                              alt={booking.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const currentSrc = e.currentTarget.src
                                if (!currentSrc.includes('placeholder')) {
                                  e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3Ctext fill='%239ca3af' font-size='12' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3ENo Image%3C/text%3E%3C/svg%3E"
                                }
                              }}
                            />
                            <div className={`absolute top-2 right-2 ${status.bg} backdrop-blur px-2 py-1 flex items-center gap-1`}>
                              <StatusIcon className={`h-3 w-3 ${status.color}`} />
                              <span className={`text-xs font-semibold ${status.color}`}>{status.label}</span>
                            </div>
                          </div>

                          {/* Content */}
                          <div className="flex-1 p-6">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex-1">
                                <h4 className="font-bold text-lg mb-1">{booking.name}</h4>
                                <div className="flex items-start gap-2 text-sm text-muted-foreground mb-3">
                                  <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                                  <span>{booking.address}</span>
                                </div>
                              </div>
                              <div className="text-right ml-4">
                                <p className="text-xl font-bold text-primary">
                                  Rp {parseInt(booking.price_per_month).toLocaleString("id-ID")}
                                </p>
                                <p className="text-xs text-muted-foreground">/bulan</p>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>Check-in:</span>
                                <span className="font-medium text-foreground">
                                  {new Date(booking.start_date).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>Check-out:</span>
                                <span className="font-medium text-foreground">
                                  {new Date(booking.end_date).toLocaleDateString("id-ID", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {booking.status === "accept" && (
                                <Link href={`/nota/${booking.id_booking}`}>
                                  <Button size="sm" className="gap-1">
                                    <Eye className="h-3 w-3" />
                                    Lihat Nota
                                  </Button>
                                </Link>
                              )}
                              <Link href={`/kos/${booking.kos_id}`}>
                                <Button size="sm" variant="outline" className="gap-1">
                                  <Building2 className="h-3 w-3" />
                                  Detail Kos
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </Card>
                    )
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
