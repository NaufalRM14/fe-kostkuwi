"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import AddKostBar from "@/components/ui/add-kost-bar"
import { 
  Building2, TrendingUp, Users, Home, DollarSign, Clock, 
  CheckCircle2, XCircle, AlertCircle, Search, Bell, Plus,
  BarChart3, Eye, Edit, Trash2, MessageSquare, Star,
  ArrowUp, ArrowDown, Activity, Calendar, ChevronRight,
  LogOut, Menu, X
} from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getOwnerReviews } from "@/lib/api/review-api"
import { getKosImageUrl } from "@/lib/api/kos-api"
import { getOwnerBookings, updateBookingStatusByOwner } from "@/lib/api/booking-api"

const API_URL = "https://learn.smktelkom-mlg.sch.id/kos/api/admin/show_kos"

async function fetchKostList(searchQuery: string = "") {
  const token = localStorage.getItem("token")
  const url = searchQuery ? `${API_URL}?search=${encodeURIComponent(searchQuery)}` : API_URL
  
  const res = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      makerID: "1",
      Authorization: `Bearer ${token}`,
    },
  })

  const text = await res.text()
  if (!res.ok) throw new Error(text || "Gagal memuat data kos")

  try {
    return JSON.parse(text)
  } catch {
    throw new Error("Invalid response format")
  }
}

export default function OwnerDashboardPage() {
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const router = useRouter()
  const queryClient = useQueryClient()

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

  // Fetch data
  const { data: kostData } = useQuery({
    queryKey: ["kostList"],
    queryFn: () => fetchKostList(),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  const { data: bookingsData } = useQuery({
    queryKey: ["ownerBookings"],
    queryFn: () => getOwnerBookings(),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  const { data: allReviewsData } = useQuery({
    queryKey: ["allOwnerReviews"],
    queryFn: async () => {
      const kosList = kostData?.data || []
      if (kosList.length === 0) return []
      
      const allReviews = await Promise.all(
        kosList.map(async (kos: any) => {
          try {
            const reviews = await getOwnerReviews(kos.id)
            return { kosId: kos.id, kosName: kos.name, reviews: reviews || [] }
          } catch {
            return { kosId: kos.id, kosName: kos.name, reviews: [] }
          }
        })
      )
      return allReviews
    },
    enabled: (kostData?.data || []).length > 0,
  })

  const kosList = kostData?.data || []
  const bookingsList = bookingsData || []

  // Update booking mutation
  const updateBookingMutation = useMutation({
    mutationFn: ({ bookingId, status }: { bookingId: number; status: 'accept' | 'reject' }) => 
      updateBookingStatusByOwner(bookingId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ownerBookings"] })
    },
  })

  // Calculate statistics
  const stats = useMemo(() => {
    const totalBookings = bookingsList.length
    const acceptedBookings = bookingsList.filter(b => b.status === "accept").length
    const pendingBookings = bookingsList.filter(b => b.status === "pending").length
    const rejectedBookings = bookingsList.filter(b => b.status === "reject").length
    
    const totalRevenue = bookingsList
      .filter(b => b.status === "accept")
      .reduce((sum, b) => {
        const price = typeof b.price_per_month === 'string' ? parseInt(b.price_per_month) : (b.price_per_month || 0)
        return sum + price
      }, 0)

    const totalKos = kosList.length
    const totalRooms = kosList.reduce((sum: number, kos: any) => sum + (kos.available_rooms || 0), 0)
    const totalReviews = allReviewsData?.reduce((sum: number, kos: any) => sum + kos.reviews.length, 0) || 0
    
    const reviewsWithRating = allReviewsData?.flatMap((kos: any) => 
      kos.reviews.filter((r: any) => r.rating)
    ) || []
    const avgRating = reviewsWithRating.length > 0
      ? (reviewsWithRating.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / reviewsWithRating.length)
      : 0

    // Calculate occupancy rate
    const occupiedRooms = acceptedBookings
    const occupancyRate = totalRooms > 0 ? (occupiedRooms / totalRooms) * 100 : 0

    return {
      totalBookings,
      acceptedBookings,
      pendingBookings,
      rejectedBookings,
      totalRevenue,
      totalKos,
      totalRooms,
      totalReviews,
      avgRating,
      occupancyRate,
    }
  }, [kosList, bookingsList, allReviewsData])

  // Get recent activities
  const recentActivities = useMemo(() => {
    const activities: any[] = []
    
    // Add recent bookings
    bookingsList.slice(0, 3).forEach(booking => {
      activities.push({
        type: 'booking',
        status: booking.status,
        text: `Pemesanan baru untuk ${booking.name}`,
        time: booking.start_date,
        id: booking.id_booking,
      })
    })

    // Add recent reviews
    const recentReviews = allReviewsData
      ?.flatMap((kos: any) => 
        kos.reviews.map((r: any) => ({
          ...r,
          kosName: kos.kosName,
        }))
      )
      .sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .slice(0, 2) || []

    recentReviews.forEach(review => {
      activities.push({
        type: 'review',
        text: `Review baru di ${review.kosName}`,
        rating: review.rating,
        time: review.created_at,
        id: review.id,
      })
    })

    return activities.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5)
  }, [bookingsList, allReviewsData])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("authToken")
    localStorage.removeItem("userRole")
    localStorage.removeItem("currentUser")
    router.push("/owner/login")
  }

  const handleAcceptBooking = (bookingId: number) => {
    updateBookingMutation.mutate({ bookingId, status: 'accept' })
  }

  const handleRejectBooking = (bookingId: number) => {
    updateBookingMutation.mutate({ bookingId, status: 'reject' })
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-6">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-muted"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/owner/dashboard" className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center bg-primary text-primary-foreground">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <span className="font-bold tracking-tight">KostKuwi</span>
                <span className="text-xs text-muted-foreground ml-2">Owner</span>
              </div>
            </Link>
          </div>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-md mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Cari properti, booking..." className="pl-10" />
            </div>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
              {stats.pendingBookings > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 bg-primary rounded-full" />
              )}
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
            {currentUser && (
              <Link href="/owner/profile">
                <div className="flex items-center gap-2 p-2 hover:bg-muted">
                  <div className="h-8 w-8 bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                    {currentUser.name?.[0]?.toUpperCase() || "O"}
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-medium">{currentUser.name || "Owner"}</div>
                    <div className="text-xs text-muted-foreground">{currentUser.email}</div>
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

      {/* Sidebar Navigation */}
      <aside className={`
        fixed left-0 top-16 h-[calc(100vh-4rem)] w-64 border-r bg-background z-40
        transition-transform duration-200 lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <nav className="p-4 space-y-1">
          <Link href="/owner/dashboard">
            <div className="flex items-center gap-3 px-3 py-2 bg-muted font-medium">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </div>
          </Link>
          <Link href="/owner/kos">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <Home className="h-4 w-4" />
              Manajemen Kos
            </div>
          </Link>
          <Link href="/owner/bookings">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <Calendar className="h-4 w-4" />
              <span>Pemesanan</span>
              {stats.pendingBookings > 0 && (
                <Badge variant="default" className="ml-auto">{stats.pendingBookings}</Badge>
              )}
            </div>
          </Link>
          <Link href="/owner/reviews">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <MessageSquare className="h-4 w-4" />
              Ulasan
            </div>
          </Link>
          <Link href="/owner/facilities">
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
              <Activity className="h-4 w-4" />
              Kelola Fasilitas
            </div>
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="lg:pl-64 pt-16">
        <div className="p-6 space-y-6">
          {/* Page Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
              <p className="text-muted-foreground">
                Selamat datang kembali, {currentUser?.name || "Owner"}
              </p>
            </div>
            <AddKostBar />
          </div>

          {/* KPI Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {/* Total Revenue */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="outline" className="gap-1">
                  <ArrowUp className="h-3 w-3" />
                  12%
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Pendapatan</p>
                <p className="text-2xl font-bold">Rp {(stats.totalRevenue / 1000000).toFixed(1)}jt</p>
                <p className="text-xs text-muted-foreground mt-1">dari {stats.acceptedBookings} booking</p>
              </div>
            </Card>

            {/* Occupancy Rate */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="outline" className="gap-1">
                  <ArrowUp className="h-3 w-3" />
                  8%
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Occupancy Rate</p>
                <p className="text-2xl font-bold">{stats.occupancyRate.toFixed(0)}%</p>
                <p className="text-xs text-muted-foreground mt-1">{stats.acceptedBookings}/{stats.totalRooms} kamar</p>
              </div>
            </Card>

            {/* Total Properties */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                  <Building2 className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="outline">Aktif</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Properti</p>
                <p className="text-2xl font-bold">{stats.totalKos}</p>
                <p className="text-xs text-muted-foreground mt-1">{stats.totalRooms} total kamar</p>
              </div>
            </Card>

            {/* Average Rating */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                  <Star className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="outline">{stats.totalReviews} ulasan</Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Rating Rata-rata</p>
                <p className="text-2xl font-bold">{stats.avgRating.toFixed(1)} ★</p>
                <p className="text-xs text-muted-foreground mt-1">dari semua properti</p>
              </div>
            </Card>
          </div>

          {/* Quick Stats Row */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Diterima</p>
                  <p className="text-xl font-bold">{stats.acceptedBookings}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-yellow-500/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Menunggu</p>
                  <p className="text-xl font-bold">{stats.pendingBookings}</p>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-red-500/10 flex items-center justify-center">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Ditolak</p>
                  <p className="text-xl font-bold">{stats.rejectedBookings}</p>
                </div>
              </div>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Recent Bookings */}
            <Card className="lg:col-span-2">
              <div className="p-6 border-b flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Pemesanan Terbaru</h3>
                  <p className="text-sm text-muted-foreground">Butuh persetujuan Anda</p>
                </div>
                <Link href="/owner/bookings">
                  <Button variant="ghost" size="sm" className="gap-1">
                    Lihat Semua
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="p-6">
                {bookingsList.filter(b => b.status === "pending").length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <Clock className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Tidak ada pemesanan pending</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookingsList.filter(b => b.status === "pending").slice(0, 4).map(booking => (
                      <div key={booking.id_booking} className="flex items-start gap-4 p-4 border hover:bg-muted/50">
                        <div className="flex-1">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-medium">KH-{String(booking.id_booking).padStart(4, "0")}</p>
                              <p className="text-sm text-muted-foreground">{booking.name}</p>
                            </div>
                            <Badge variant="outline">Pending</Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {new Date(booking.start_date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                            </span>
                            <span className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              Rp {(typeof booking.price_per_month === 'string' ? parseInt(booking.price_per_month) : booking.price_per_month || 0).toLocaleString("id-ID")}
                            </span>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <Button 
                              size="sm" 
                              onClick={() => handleAcceptBooking(booking.id_booking)}
                              disabled={updateBookingMutation.isPending}
                              className="gap-1"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Terima
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleRejectBooking(booking.id_booking)}
                              disabled={updateBookingMutation.isPending}
                              className="gap-1"
                            >
                              <XCircle className="h-3 w-3" />
                              Tolak
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>

            {/* Activity Feed */}
            <Card>
              <div className="p-6 border-b">
                <h3 className="font-semibold">Aktivitas Terbaru</h3>
                <p className="text-sm text-muted-foreground">Real-time updates</p>
              </div>
              <div className="p-6">
                {recentActivities.length === 0 ? (
                  <div className="py-12 text-center text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-3 opacity-50" />
                    <p>Belum ada aktivitas</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recentActivities.map((activity, i) => (
                      <div key={i} className="flex gap-3">
                        <div className={`
                          h-8 w-8 flex items-center justify-center flex-shrink-0
                          ${activity.type === 'booking' ? 'bg-blue-500/10' : 'bg-yellow-500/10'}
                        `}>
                          {activity.type === 'booking' ? (
                            <Calendar className={`h-4 w-4 ${
                              activity.status === 'accept' ? 'text-green-600' :
                              activity.status === 'pending' ? 'text-yellow-600' :
                              'text-red-600'
                            }`} />
                          ) : (
                            <Star className="h-4 w-4 text-yellow-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{activity.text}</p>
                          {activity.rating && (
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i} 
                                  className={`h-3 w-3 ${i < activity.rating ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`}
                                />
                              ))}
                            </div>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(activity.time).toLocaleDateString("id-ID", { 
                              day: "numeric", 
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Property Grid */}
          <Card>
            <div className="p-6 border-b flex items-center justify-between">
              <div>
                <h3 className="font-semibold">Properti Anda</h3>
                <p className="text-sm text-muted-foreground">{stats.totalKos} properti aktif</p>
              </div>
              <Link href="/owner/dashboard?tab=kos">
                <Button variant="ghost" size="sm" className="gap-1">
                  Kelola Semua
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            <div className="p-6">
              {kosList.length === 0 ? (
                <div className="py-12 text-center">
                  <Home className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                  <p className="text-muted-foreground mb-4">Belum ada properti</p>
                  <AddKostBar />
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {kosList.slice(0, 6).map((kos: any) => {
                    const kosReviews = allReviewsData?.find((kr: any) => kr.kosId === kos.id)?.reviews || []
                    const kosRating = kosReviews.filter((r: any) => r.rating).length > 0
                      ? (kosReviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / kosReviews.filter((r: any) => r.rating).length).toFixed(1)
                      : null

                    let imageUrl = "/placeholder.svg"
                    if (kos.kos_image && kos.kos_image.length > 0) {
                      imageUrl = getKosImageUrl(kos.kos_image[0])
                    } else if (kos.image) {
                      if (kos.image.startsWith('http')) {
                        imageUrl = kos.image
                      } else {
                        const cleanImage = kos.image.startsWith('/') ? kos.image.slice(1) : kos.image
                        imageUrl = `https://learn.smktelkom-mlg.sch.id/kos/${cleanImage}`
                      }
                    }

                    return (
                      <Card key={kos.id} className="overflow-hidden hover:border-primary/50 transition-colors">
                        <div className="aspect-video relative overflow-hidden bg-muted">
                          <img
                            src={imageUrl}
                            alt={kos.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const currentSrc = e.currentTarget.src
                              if (!currentSrc.includes('placeholder')) {
                                e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23e5e7eb' width='100' height='100'/%3E%3Ctext fill='%239ca3af' font-size='12' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3ENo Image%3C/text%3E%3C/svg%3E"
                              }
                            }}
                          />
                          {kosRating && (
                            <div className="absolute top-2 right-2 bg-background/90 backdrop-blur px-2 py-1 flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                              <span className="text-sm font-semibold">{kosRating}</span>
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h4 className="font-semibold truncate mb-1">{kos.name}</h4>
                          <p className="text-sm text-muted-foreground truncate mb-2">{kos.address}</p>
                          <div className="flex items-center justify-between mb-3">
                            <p className="font-bold text-primary">
                              Rp {parseInt(kos.price_per_month || 0).toLocaleString("id-ID")}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {kos.available_rooms || 0} kamar
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="flex-1 gap-1">
                              <Eye className="h-3 w-3" />
                              Lihat
                            </Button>
                            <Button size="sm" variant="ghost" className="gap-1">
                              <Edit className="h-3 w-3" />
                              Edit
                            </Button>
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
