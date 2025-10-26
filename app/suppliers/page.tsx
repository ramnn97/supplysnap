"use client"

import React, { useState, useMemo, useEffect } from "react"
import { Search, MapPin, Filter, ChevronDown, RefreshCw, Star, Clock, TrendingUp, Users, Heart, Share2, Eye, ShoppingCart, Zap } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { SupplierCard } from "@/components/supplier-card"
import { getAllSuppliers, initializeSuppliers } from "@/lib/data"
import { RealTimeManager } from "@/lib/real-time-manager"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"

export default function SupplierDiscoveryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [location, setLocation] = useState("Mumbai")
  const [category, setCategory] = useState("all")
  const [sortBy, setSortBy] = useState("rating")
  const [refreshKey, setRefreshKey] = useState(0)
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [favorites, setFavorites] = useState<Set<string>>(new Set())
  const [activeTab, setActiveTab] = useState("all")
  const [showFilters, setShowFilters] = useState(false)

  const filteredSuppliers = useMemo(() => {
    const allSuppliers = getAllSuppliers()
    console.log("🏪 All suppliers for filtering:", allSuppliers)
    
    const filtered = allSuppliers.filter((supplier) => {
      const matchesSearch =
        supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        supplier.materials.some((material) => material.toLowerCase().includes(searchTerm.toLowerCase()))
      const matchesCategory =
        category === "all" ||
        supplier.materials.some((material) => material.toLowerCase().includes(category.toLowerCase()))
      const matchesLocation = supplier.location.toLowerCase().includes(location.toLowerCase())
      // Show all suppliers to users (verified and unverified)
      // For admin view, we might want to show all suppliers
      // For regular users, we could filter by isVerified
      const isVerified = supplier.isVerified || true // Show all suppliers for now

      console.log(`🏪 Supplier ${supplier.name}: search=${matchesSearch}, category=${matchesCategory}, location=${matchesLocation}, verified=${isVerified}`)

      return matchesSearch && matchesCategory && matchesLocation
    })
    
    console.log("🏪 Filtered suppliers:", filtered)

    // Sort suppliers
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating
        case "distance":
          return Number.parseFloat(a.distance) - Number.parseFloat(b.distance)
        case "reviews":
          return b.reviews - a.reviews
        default:
          return 0
      }
    })

    return filtered
  }, [searchTerm, category, location, sortBy, refreshKey])

  // Track page view on mount
  useEffect(() => {
    initializeSuppliers() // Initialize suppliers in localStorage
    RealTimeManager.trackActivity('user', 'page_view', {
      message: 'User viewed suppliers discovery page',
      page: 'suppliers',
      filters: { search: searchTerm, category, location, sortBy }
    })
  }, [])

  // Listen for supplier updates
  useEffect(() => {
    const handleSupplierUpdate = () => {
      console.log("🏪 Suppliers page: Received supplier update event")
      setRefreshKey(prev => prev + 1) // Force re-render
    }

    window.addEventListener("suppliersUpdated", handleSupplierUpdate)
    
    return () => {
      window.removeEventListener("suppliersUpdated", handleSupplierUpdate)
    }
  }, [])

  // Listen for supplier updates from admin panel
  useEffect(() => {
    const handleSupplierUpdate = () => {
      console.log("🏪 Suppliers page: Received supplier update event")
      setRefreshKey(prev => prev + 1) // Force re-render
    }

    if (typeof window !== "undefined") {
      window.addEventListener("suppliersUpdated", handleSupplierUpdate)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("suppliersUpdated", handleSupplierUpdate)
      }
    }
  }, [])

  // Auto-refresh every 5 seconds to pick up new suppliers
  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey(prev => prev + 1)
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  // Helper functions for creative features
  const toggleFavorite = (supplierId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev)
      if (newFavorites.has(supplierId)) {
        newFavorites.delete(supplierId)
      } else {
        newFavorites.add(supplierId)
      }
      return newFavorites
    })
  }

  const getSupplierStats = () => {
    const total = getAllSuppliers().length
    const verified = getAllSuppliers().filter(s => s.isVerified).length
    const avgRating = getAllSuppliers().reduce((sum, s) => sum + s.rating, 0) / total
    return { total, verified, avgRating }
  }

  const getTopSuppliers = () => {
    return getAllSuppliers()
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3)
  }

  const stats = getSupplierStats()
  const topSuppliers = getTopSuppliers()

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Enhanced Header with Stats */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Discover Suppliers</h1>
              <p className="text-supply-text dark:text-gray-300 mt-2">
                Find verified suppliers near you • {stats.verified} verified • {stats.avgRating.toFixed(1)}★ average
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
                className="flex items-center gap-2"
              >
                {viewMode === "grid" ? <Eye className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                {viewMode === "grid" ? "List View" : "Grid View"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRefreshKey(prev => prev + 1)}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>

          {/* Quick Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">Total Suppliers</p>
                    <p className="text-2xl font-bold">{stats.total}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm">Verified</p>
                    <p className="text-2xl font-bold">{stats.verified}</p>
                  </div>
                  <Star className="h-8 w-8 text-green-200" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-purple-100 text-sm">Avg Rating</p>
                    <p className="text-2xl font-bold">{stats.avgRating.toFixed(1)}★</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-purple-200" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Enhanced Search and Filters */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-supply-text dark:text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search suppliers or materials..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg shadow-sm focus:ring-supply-primary focus:border-supply-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                />
              </div>
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-supply-text dark:text-gray-400" />
                <Input
                  type="text"
                  placeholder="Your location (e.g., Mumbai)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-lg shadow-sm focus:ring-supply-primary focus:border-supply-primary bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                />
              </div>
              <div className="flex gap-2">
                {/* Category Filter */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 rounded-lg shadow-sm hover:shadow-md transition-shadow bg-white text-supply-text hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700"
                    >
                      <Filter className="h-5 w-5" />
                      Category: {category === "all" ? "All" : category}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56 bg-white rounded-lg shadow-lg dark:bg-gray-800 dark:border-gray-700">
                    <DropdownMenuLabel className="text-gray-900 dark:text-white">Filter by Category</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-gray-200 dark:bg-gray-700" />
                    <DropdownMenuRadioGroup value={category} onValueChange={setCategory}>
                      <DropdownMenuRadioItem value="all">All Categories</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Vegetables">Vegetables</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Spices">Spices</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Grains">Grains</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Oils">Oils</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Dairy">Dairy</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="Fruits">Fruits</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Sort Filter */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      className="flex items-center gap-2 rounded-lg shadow-sm hover:shadow-md transition-shadow bg-white text-supply-text hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 border-gray-200 dark:border-gray-700"
                    >
                      Sort: {sortBy === "rating" ? "Rating" : sortBy === "distance" ? "Distance" : "Reviews"}
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-40 bg-white rounded-lg shadow-lg dark:bg-gray-800 dark:border-gray-700">
                    <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
                      <DropdownMenuRadioItem value="rating">Rating</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="distance">Distance</DropdownMenuRadioItem>
                      <DropdownMenuRadioItem value="reviews">Reviews</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            
            {/* Quick Category Tabs */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={category === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory("all")}
                className={category === "all" ? "bg-supply-primary text-white" : ""}
              >
                All ({getAllSuppliers().length})
              </Button>
              <Button
                variant={category === "Vegetables" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory("Vegetables")}
                className={category === "Vegetables" ? "bg-supply-primary text-white" : ""}
              >
                Vegetables
              </Button>
              <Button
                variant={category === "Spices" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory("Spices")}
                className={category === "Spices" ? "bg-supply-primary text-white" : ""}
              >
                Spices
              </Button>
              <Button
                variant={category === "Oils" ? "default" : "outline"}
                size="sm"
                onClick={() => setCategory("Oils")}
                className={category === "Oils" ? "bg-supply-primary text-white" : ""}
              >
                Oils
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Top Suppliers Section */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Top Rated Suppliers
            </CardTitle>
            <CardDescription>Our highest-rated suppliers based on customer reviews</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {topSuppliers.map((supplier, index) => (
                <div key={supplier.id} className="flex items-center gap-3 p-3 rounded-lg border hover:shadow-md transition-shadow">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold">
                      {index + 1}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 dark:text-white truncate">{supplier.name}</h4>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      <span className="text-sm text-gray-600 dark:text-gray-400">{supplier.rating.toFixed(1)}</span>
                      <span className="text-xs text-gray-500">({supplier.reviews} reviews)</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-supply-text dark:text-gray-300">
            Found {filteredSuppliers.length} supplier{filteredSuppliers.length !== 1 ? "s" : ""}
            {searchTerm && ` for "${searchTerm}"`}
            {category !== "all" && ` in ${category}`}
          </p>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              Auto-refresh: 5s
            </Badge>
          </div>
        </div>

        {/* Enhanced Supplier Grid */}
        {filteredSuppliers.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-center">
                <Search className="h-16 w-16 mx-auto text-gray-400 mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No suppliers found</h3>
                <p className="text-supply-text dark:text-gray-300 mb-4">Try adjusting your search criteria or location.</p>
                <Button onClick={() => {setSearchTerm(""); setCategory("all")}} className="bg-supply-primary hover:bg-supply-primary/90">
                  Clear Filters
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}>
            {filteredSuppliers.map((supplier) => (
              <Card key={supplier.id} className={`group hover:shadow-lg transition-all duration-300 ${viewMode === "list" ? "flex flex-row" : ""} ${favorites.has(supplier.id) ? "ring-2 ring-red-500" : ""}`}>
                <div className="relative">
                  <div className="absolute top-3 right-3 z-10">
                    <Button
                      variant="ghost"
                      size="icon"
                      className={`h-8 w-8 rounded-full transition-colors ${
                        favorites.has(supplier.id) 
                          ? "bg-red-500 text-white hover:bg-red-600" 
                          : "bg-white/80 text-gray-600 hover:bg-red-500 hover:text-white"
                      }`}
                      onClick={() => toggleFavorite(supplier.id)}
                    >
                      <Heart className={`h-4 w-4 ${favorites.has(supplier.id) ? "fill-current" : ""}`} />
                    </Button>
                  </div>
                  <SupplierCard {...supplier} />
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
