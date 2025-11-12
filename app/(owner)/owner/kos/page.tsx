"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import AddKostBar from "@/components/ui/add-kost-bar"
import EditKostModal from "@/components/ui/edit-kost-modal"
import { 
  Building2, Search, Home, Edit, Trash2, Eye, MapPin,
  Filter, Grid3x3, List, RefreshCw, Menu, X, LogOut,
  Bell, ChevronLeft, Users, DollarSign, Star
} from "lucide-react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { getOwnerReviews } from "@/lib/api/review-api"
import { getKosImageUrl } from "@/lib/api/kos-api"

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

async function deleteKost(kosId: number) {
  const token = localStorage.getItem("token")
  const DELETE_URL = `https://learn.smktelkom-mlg.sch.id/kos/api/admin/delete_kos/${kosId}`
  
  const res = await fetch(DELETE_URL, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
      makerID: "1",
      Authorization: `Bearer ${token}`,
    },
  })

  const text = await res.text()
  if (!res.ok) throw new Error(text || "Gagal menghapus kos")

  try {
    return JSON.parse(text)
  } catch {
    return { success: true }
  }
}

export default function ManajemenKosPage() {
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [editingKos, setEditingKos] = useState<any>(null)
  const [selectedGender, setSelectedGender] = useState<string>("all")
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

  // Fetch kost data
  const { data: kostData, isLoading, error, refetch } = useQuery({
    queryKey: ["kostList", searchQuery],
    queryFn: () => fetchKostList(searchQuery),
    enabled: typeof window !== "undefined" && !!localStorage.getItem("token"),
  })

  // Fetch reviews for stats
  const { data: allReviewsData } = useQuery({
    queryKey: ["allOwnerReviews"],
    queryFn: async () => {
      const kosList = kostData?.data || []
      if (kosList.length === 0) return []
      
      const allReviews = await Promise.all(
        kosList.map(async (kos: any) => {
          try {
            const reviews = await getOwnerReviews(kos.id)
            return { kosId: kos.id, reviews: reviews || [] }
          } catch {
            return { kosId: kos.id, reviews: [] }
          }
        })
      )
      return allReviews
    },
    enabled: (kostData?.data || []).length > 0,
  })

  const kosList = kostData?.data || []

  // Filter by gender
  const filteredKosList = selectedGender === "all" 
    ? kosList 
    : kosList.filter((kos: any) => kos.gender === selectedGender)

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (kosId: number) => deleteKost(kosId),
    onSuccess: () => {
      alert("✅ Kos berhasil dihapus!")
      refetch()
    },
    onError: (error: Error) => {
      alert(error.message || "Gagal menghapus kos")
    }
  })

  const handleDelete = (kos: any) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus kos "${kos.name}"?`)) {
      deleteMutation.mutate(kos.id)
    }
  }

  const handleLogout = () => {
    localStorage.clear()
    sessionStorage.clear()
    router.push("/owner/login")
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    refetch()
  }

  const getInitials = (name: string) => {
    return name?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) || "O"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-muted"
            >
              {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/owner/dashboard" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
              <ChevronLeft className="h-4 w-4" />
              <span className="text-sm">Kembali</span>
            </Link>
            <div className="h-6 w-px bg-border mx-2" />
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

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
            {currentUser && (
              <Link href="/owner/profile">
                <div className="flex items-center gap-2 p-2 hover:bg-muted">
                  <div className="h-8 w-8 bg-primary text-primary-foreground flex items-center justify-center font-semibold text-sm">
                    {getInitials(currentUser.name)}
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

      {/* Main Content */}
      <main className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manajemen Kos</h1>
            <p className="text-muted-foreground">
              Kelola semua properti kos Anda
            </p>
          </div>
          <AddKostBar />
        </div>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary/10 flex items-center justify-center">
                <Home className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Kos</p>
                <p className="text-2xl font-bold">{kosList.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-blue-500/10 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Kamar</p>
                <p className="text-2xl font-bold">
                  {kosList.reduce((sum: number, kos: any) => sum + (kos.available_rooms || 0), 0)}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-yellow-500/10 flex items-center justify-center">
                <Star className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Ulasan</p>
                <p className="text-2xl font-bold">
                  {allReviewsData?.reduce((sum: number, kos: any) => sum + kos.reviews.length, 0) || 0}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-green-500/10 flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg. Harga</p>
                <p className="text-2xl font-bold">
                  {kosList.length > 0 
                    ? `${(kosList.reduce((sum: number, kos: any) => sum + parseInt(kos.price_per_month || 0), 0) / kosList.length / 1000).toFixed(0)}k`
                    : "0"}
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Filters & Search */}
        <Card className="p-6">
          <div className="flex flex-col md:flex-row gap-4">
            <form onSubmit={handleSearch} className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari kos berdasarkan nama atau alamat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Button type="submit" disabled={isLoading}>
                Cari
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => { setSearchQuery(""); refetch(); }}
                disabled={isLoading}
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
            </form>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <select
                value={selectedGender}
                onChange={(e) => setSelectedGender(e.target.value)}
                className="h-9 px-3 py-1 border rounded-md text-sm bg-background"
              >
                <option value="all">Semua Gender</option>
                <option value="male">Laki-laki</option>
                <option value="female">Perempuan</option>
              </select>

              <div className="h-6 w-px bg-border mx-2" />

              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("grid")}
              >
                <Grid3x3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="icon"
                onClick={() => setViewMode("list")}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Kos List */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="ml-3 text-muted-foreground">Memuat data kos...</p>
          </div>
        ) : error ? (
          <Card className="p-12 text-center">
            <p className="text-red-600 mb-4">
              {(error as Error)?.message || "Gagal memuat data kos"}
            </p>
            <Button onClick={() => refetch()}>Coba Lagi</Button>
          </Card>
        ) : filteredKosList.length === 0 ? (
          <Card className="p-12 text-center">
            <Home className="h-16 w-16 text-muted-foreground opacity-50 mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">
              {searchQuery || selectedGender !== "all" 
                ? "Tidak ada kos yang ditemukan" 
                : "Belum ada kos yang ditambahkan"}
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              {searchQuery || selectedGender !== "all"
                ? "Coba ubah filter atau kata kunci pencarian"
                : "Mulai tambahkan properti kos Anda"}
            </p>
            {!searchQuery && selectedGender === "all" && <AddKostBar />}
          </Card>
        ) : viewMode === "grid" ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredKosList.map((kos: any) => {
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
                    <div className="flex items-start gap-2 text-sm text-muted-foreground mb-2">
                      <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <span className="truncate">{kos.address}</span>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-bold text-primary">
                        Rp {parseInt(kos.price_per_month || 0).toLocaleString("id-ID")}
                      </p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {kos.gender === "male" ? "👨 Pria" : kos.gender === "female" ? "👩 Wanita" : "Campur"}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {kos.available_rooms || 0} kamar
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" className="flex-1 gap-1">
                        <Eye className="h-3 w-3" />
                        Lihat
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setEditingKos(kos)}
                        className="gap-1"
                      >
                        <Edit className="h-3 w-3" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDelete(kos)}
                        disabled={deleteMutation.isPending}
                        className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredKosList.map((kos: any) => {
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
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-64 aspect-video md:aspect-square relative overflow-hidden bg-muted">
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
                    </div>
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-bold text-lg mb-1">{kos.name}</h4>
                          <div className="flex items-start gap-2 text-sm text-muted-foreground mb-2">
                            <MapPin className="h-4 w-4 mt-0.5 flex-shrink-0" />
                            <span>{kos.address}</span>
                          </div>
                          <div className="flex items-center gap-3 flex-wrap">
                            <Badge variant="outline">
                              {kos.gender === "male" ? "👨 Laki-laki" : kos.gender === "female" ? "👩 Perempuan" : "Campur"}
                            </Badge>
                            <Badge variant="outline">
                              {kos.available_rooms || 0} kamar tersedia
                            </Badge>
                            {kosRating && (
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                <span className="font-semibold">{kosRating}</span>
                                <span className="text-sm text-muted-foreground">({kosReviews.length} ulasan)</span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="text-xl font-bold text-primary">
                            Rp {parseInt(kos.price_per_month || 0).toLocaleString("id-ID")}
                          </p>
                          <p className="text-xs text-muted-foreground">/bulan</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button size="sm" variant="outline" className="gap-1">
                          <Eye className="h-3 w-3" />
                          Lihat Detail
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => setEditingKos(kos)}
                          className="gap-1"
                        >
                          <Edit className="h-3 w-3" />
                          Edit
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleDelete(kos)}
                          disabled={deleteMutation.isPending}
                          className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          {deleteMutation.isPending ? "Menghapus..." : "Hapus"}
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </main>

      {/* Edit Modal */}
      {editingKos && (
        <EditKostModal
          kos={editingKos}
          onClose={() => setEditingKos(null)}
          onSuccess={() => {
            setEditingKos(null)
            refetch()
          }}
        />
      )}
    </div>
  )
}
