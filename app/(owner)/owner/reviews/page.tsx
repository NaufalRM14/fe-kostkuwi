"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Building2, Home, Calendar, MessageSquare, Star, Search, Bell, 
  LogOut, Menu, X, BarChart3, Activity, Filter, TrendingUp,
  User, ThumbsUp, AlertCircle
} from "lucide-react"
import { useQuery } from "@tanstack/react-query"
import { getOwnerReviews } from "@/lib/api/review-api"
import { getKosImageUrl } from "@/lib/api/kos-api"

const API_URL = "https://learn.smktelkom-mlg.sch.id/kos/api/admin/show_kos"

async function fetchKostList() {
  const token = localStorage.getItem("token")
  
  const res = await fetch(API_URL, {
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

export default function OwnerReviewsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [filterRating, setFilterRating] = useState<number | null>(null)
  const router = useRouter()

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

  // Fetch kos list
  const { data: kostData, isLoading: kosLoading } = useQuery({
    queryKey: ["kostList"],
    queryFn: fetchKostList,
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  // Fetch all reviews for all kos
  const { data: allReviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ["allOwnerReviews"],
    queryFn: async () => {
      const kosList = kostData?.data || []
      if (kosList.length === 0) return []
      
      const allReviews = await Promise.all(
        kosList.map(async (kos: any) => {
          try {
            const reviews = await getOwnerReviews(kos.id)
            return { 
              kosId: kos.id, 
              kosName: kos.name, 
              kosAddress: kos.address,
              kosImage: kos.kos_image?.[0] || kos.image,
              reviews: reviews || [] 
            }
          } catch {
            return { 
              kosId: kos.id, 
              kosName: kos.name, 
              kosAddress: kos.address,
              kosImage: kos.kos_image?.[0] || kos.image,
              reviews: [] 
            }
          }
        })
      )
      return allReviews
    },
    enabled: (kostData?.data || []).length > 0,
  })

  // Calculate statistics
  const stats = useMemo(() => {
    if (!allReviewsData) return {
      totalReviews: 0,
      avgRating: 0,
      fiveStarCount: 0,
      fourStarCount: 0,
      threeStarCount: 0,
      twoStarCount: 0,
      oneStarCount: 0,
    }

    const allReviews = allReviewsData.flatMap((kos: any) => kos.reviews)
    const reviewsWithRating = allReviews.filter((r: any) => r.rating)
    
    const avgRating = reviewsWithRating.length > 0
      ? reviewsWithRating.reduce((sum: number, r: any) => sum + (r.rating || 0), 0) / reviewsWithRating.length
      : 0

    return {
      totalReviews: allReviews.length,
      avgRating,
      fiveStarCount: reviewsWithRating.filter((r: any) => r.rating === 5).length,
      fourStarCount: reviewsWithRating.filter((r: any) => r.rating === 4).length,
      threeStarCount: reviewsWithRating.filter((r: any) => r.rating === 3).length,
      twoStarCount: reviewsWithRating.filter((r: any) => r.rating === 2).length,
      oneStarCount: reviewsWithRating.filter((r: any) => r.rating === 1).length,
    }
  }, [allReviewsData])

  // Filter and search reviews
  const filteredReviews = useMemo(() => {
    if (!allReviewsData) return []

    let result = allReviewsData.flatMap((kos: any) => 
      kos.reviews.map((review: any) => ({
        ...review,
        kosId: kos.kosId,
        kosName: kos.kosName,
        kosAddress: kos.kosAddress,
        kosImage: kos.kosImage,
      }))
    )

    // Filter by rating
    if (filterRating !== null) {
      result = result.filter((r: any) => r.rating === filterRating)
    }

    // Search by kos name or review content
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter((r: any) => 
        r.kosName?.toLowerCase().includes(query) ||
        r.ulasan?.toLowerCase().includes(query) ||
        r.user_name?.toLowerCase().includes(query)
      )
    }

    // Sort by date (newest first)
    return result.sort((a: any, b: any) => 
      new Date(b.created_at || b.updated_at || 0).getTime() - 
      new Date(a.created_at || a.updated_at || 0).getTime()
    )
  }, [allReviewsData, filterRating, searchQuery])

  const handleLogout = () => {
    localStorage.clear()
    sessionStorage.clear()
    router.push("/owner/login")
  }

  const getImageUrl = (image: any) => {
    if (!image) return "/placeholder.svg"
    if (Array.isArray(image)) {
      return image.length > 0 ? getKosImageUrl(image[0]) : "/placeholder.svg"
    }
    if (typeof image === 'string') {
      if (image.startsWith('http')) return image
      const cleanImage = image.startsWith('/') ? image.slice(1) : image
      return `https://learn.smktelkom-mlg.sch.id/kos/${cleanImage}`
    }
    return "/placeholder.svg"
  }

  const isLoading = kosLoading || reviewsLoading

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

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="h-4 w-4" />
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
            <div className="flex items-center gap-3 px-3 py-2 hover:bg-muted">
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
              Pemesanan
            </div>
          </Link>
          <Link href="/owner/reviews">
            <div className="flex items-center gap-3 px-3 py-2 bg-muted font-medium">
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
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Ulasan & Rating</h1>
            <p className="text-muted-foreground">
              Kelola ulasan dari penghuni kos Anda
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                  <MessageSquare className="h-5 w-5 text-primary" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Total Ulasan</p>
              <p className="text-2xl font-bold">{stats.totalReviews}</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-10 w-10 bg-yellow-500/10 flex items-center justify-center">
                  <Star className="h-5 w-5 text-yellow-500" />
                </div>
              </div>
              <p className="text-sm text-muted-foreground">Rating Rata-rata</p>
              <p className="text-2xl font-bold">{stats.avgRating.toFixed(1)} ★</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-1 mb-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">5 Bintang</p>
              <p className="text-2xl font-bold">{stats.fiveStarCount}</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-1 mb-2">
                {[...Array(4)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                ))}
                <Star className="h-4 w-4 text-gray-300" />
              </div>
              <p className="text-sm text-muted-foreground">4 Bintang</p>
              <p className="text-2xl font-bold">{stats.fourStarCount}</p>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-1 mb-2">
                {[...Array(3)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                ))}
                {[...Array(2)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 text-gray-300" />
                ))}
              </div>
              <p className="text-sm text-muted-foreground">≤3 Bintang</p>
              <p className="text-2xl font-bold">{stats.threeStarCount + stats.twoStarCount + stats.oneStarCount}</p>
            </Card>
          </div>

          {/* Filters */}
          <Card className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Cari ulasan, nama kos, atau pengguna..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={filterRating === null ? "default" : "outline"}
                  onClick={() => setFilterRating(null)}
                  size="sm"
                >
                  Semua
                </Button>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <Button
                    key={rating}
                    variant={filterRating === rating ? "default" : "outline"}
                    onClick={() => setFilterRating(rating)}
                    size="sm"
                    className="gap-1"
                  >
                    {rating} <Star className="h-3 w-3" />
                  </Button>
                ))}
              </div>
            </div>
          </Card>

          {/* Reviews List */}
          <Card>
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">Daftar Ulasan</h3>
                  <p className="text-sm text-muted-foreground">
                    {filteredReviews.length} ulasan {filterRating !== null && `dengan ${filterRating} bintang`}
                  </p>
                </div>
              </div>
            </div>
            <div className="p-6">
              {isLoading ? (
                <div className="py-12 text-center">
                  <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-muted-foreground">Memuat ulasan...</p>
                </div>
              ) : filteredReviews.length === 0 ? (
                <div className="py-12 text-center">
                  <MessageSquare className="h-16 w-16 text-muted-foreground opacity-50 mx-auto mb-4" />
                  <p className="text-muted-foreground mb-2">
                    {searchQuery || filterRating !== null 
                      ? "Tidak ada ulasan yang sesuai dengan filter"
                      : "Belum ada ulasan"
                    }
                  </p>
                  {(searchQuery || filterRating !== null) && (
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSearchQuery("")
                        setFilterRating(null)
                      }}
                    >
                      Reset Filter
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReviews.map((review: any, index: number) => (
                    <Card key={review.id || index} className="overflow-hidden">
                      <div className="p-6">
                        <div className="flex gap-4">
                          {/* Kos Image */}
                          <div className="flex-shrink-0">
                            <div className="w-20 h-20 rounded overflow-hidden bg-muted">
                              <img
                                src={getImageUrl(review.kosImage)}
                                alt={review.kosName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect fill='%23e5e7eb' width='80' height='80'/%3E%3Ctext fill='%239ca3af' font-size='10' x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle'%3ENo Image%3C/text%3E%3C/svg%3E"
                                }}
                              />
                            </div>
                          </div>

                          {/* Review Content */}
                          <div className="flex-1 min-w-0">
                            {/* Header */}
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <Link href={`/kos/${review.kosId}`}>
                                  <h4 className="font-semibold hover:text-primary hover:underline">
                                    {review.kosName || "Kos Tanpa Nama"}
                                  </h4>
                                </Link>
                                <p className="text-sm text-muted-foreground">
                                  {review.kosAddress || "Alamat tidak tersedia"}
                                </p>
                              </div>
                              {review.rating && (
                                <div className="flex items-center gap-1 bg-yellow-50 px-3 py-1">
                                  <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                  <span className="font-semibold">{review.rating}</span>
                                </div>
                              )}
                            </div>

                            {/* Rating Stars */}
                            {review.rating && (
                              <div className="flex items-center gap-1 mb-3">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating
                                        ? "text-yellow-500 fill-yellow-500"
                                        : "text-gray-300"
                                    }`}
                                  />
                                ))}
                              </div>
                            )}

                            {/* Review Text */}
                            {review.ulasan && (
                              <p className="text-sm mb-3 leading-relaxed">
                                {review.ulasan}
                              </p>
                            )}

                            {/* Footer */}
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <User className="h-4 w-4" />
                                <span>{review.user_name || "Pengguna Anonim"}</span>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {review.created_at || review.updated_at
                                  ? new Date(review.created_at || review.updated_at).toLocaleDateString("id-ID", {
                                      day: "numeric",
                                      month: "long",
                                      year: "numeric",
                                    })
                                  : "Tanggal tidak tersedia"}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>
      </main>
    </div>
  )
}
