"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Plus, Edit, Trash2, Activity as ActivityIcon, Users, ShoppingCart, TrendingUp, AlertCircle, RefreshCw, Eye } from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { toast } from "sonner"
import { addSupplier, getAllSuppliers, updateSupplierVerification, deleteSupplier, mockMaterials, initializeSuppliers } from "@/lib/data"
import { RealTimeManager, type Activity, type LiveStats } from "@/lib/real-time-manager"
import type { Supplier } from "@/lib/types"

// Mock data for admin panel
interface MaterialPrice {
  id: string
  supplierId: string
  supplierName: string
  material: string
  price: string
  unit: string
}

const initialMaterialPrices: MaterialPrice[] = [
  { id: "mp1", supplierId: "1", supplierName: "Fresh Greens Mart", material: "Potatoes", price: "₹25", unit: "kg" },
  { id: "mp2", supplierId: "1", supplierName: "Fresh Greens Mart", material: "Tomatoes", price: "₹30", unit: "kg" },
  {
    id: "mp3",
    supplierId: "2",
    supplierName: "Spice Route Traders",
    material: "Red Chilli Powder",
    price: "₹150",
    unit: "kg",
  },
]

export default function AdminPanelPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>(getAllSuppliers())
  const [materialPrices, setMaterialPrices] = useState<MaterialPrice[]>(initialMaterialPrices)
  const [showAddSupplierDialog, setShowAddSupplierDialog] = useState(false)
  
  // Real-time state - initialize with SSR-safe values
  const [recentActivities, setRecentActivities] = useState<Activity[]>(RealTimeManager.getActivities())
  const [allOrders, setAllOrders] = useState<any[]>(RealTimeManager.getAllOrders())
  const [liveStats, setLiveStats] = useState<LiveStats>(RealTimeManager.getLiveStats())
  const [isLive, setIsLive] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)
  
  // Debug: Log suppliers when they change
  useEffect(() => {
    console.log("🏪 Admin panel suppliers updated:", suppliers)
  }, [suppliers])

  // State for new supplier form
  const [newSupplier, setNewSupplier] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    materials: "",
    description: "",
    deliverySpeed: "Same day",
    priceRange: "₹₹",
    deliveryInfo: "",
  })

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault()
    if (newSupplier.name && newSupplier.email && newSupplier.phone && newSupplier.location && newSupplier.materials) {
      const newId = `s${Date.now()}`
      const supplier: Supplier = {
        id: newId,
        name: newSupplier.name,
        email: newSupplier.email,
        phone: newSupplier.phone,
        location: newSupplier.location,
        distance: "0 km", // Will be calculated based on location
        rating: 4.0, // Default rating for new suppliers
        reviews: 0,
        materials: newSupplier.materials.split(",").map((m) => m.trim()),
        priceRange: newSupplier.priceRange,
        deliverySpeed: newSupplier.deliverySpeed,
        imageUrl: "/images/suppliers/fresh-greens-mart.jpg", // Default image
        profileImage: "/images/profile-avatar-1.jpg", // Default profile image
        description: newSupplier.description || "Quality supplier providing fresh materials.",
        isVerified: true, // Automatically verify new suppliers added by admin
        deliveryInfo: newSupplier.deliveryInfo || "Standard delivery terms apply.",
      }

      // Add to global suppliers list
      addSupplier(supplier)

      // Update local state by adding the new supplier directly
      setSuppliers(prevSuppliers => [...prevSuppliers, supplier])
      
      console.log("🏪 New supplier added:", supplier)
      
      // Track supplier addition activity
      RealTimeManager.trackActivity('supplier', 'added', {
        message: `New supplier "${supplier.name}" added to platform`,
        supplierName: supplier.name,
        supplierId: supplier.id,
        materials: supplier.materials,
        location: supplier.location
      })

      // Reset form
      setNewSupplier({
        name: "",
        email: "",
        phone: "",
        location: "",
        materials: "",
        description: "",
        deliverySpeed: "Same day",
        priceRange: "₹₹",
        deliveryInfo: "",
      })

      setShowAddSupplierDialog(false)
      toast.success(`Supplier "${supplier.name}" added and verified successfully!`)
    } else {
      toast.error("Please fill all required fields.")
    }
  }

  const handleVerifySupplier = (id: string, isVerified: boolean) => {
    const supplier = suppliers.find(s => s.id === id)
    
    if (!supplier) {
      toast.error("Supplier not found!")
      return
    }
    
    // Update in global data
    updateSupplierVerification(id, isVerified)
    
    // Update local state
    setSuppliers(prevSuppliers => 
      prevSuppliers.map((s) => (s.id === id ? { ...s, isVerified: isVerified } : s))
    )
    
    // Track verification activity
    RealTimeManager.trackActivity('supplier', isVerified ? 'verified' : 'unverified', {
      message: `Supplier "${supplier.name}" ${isVerified ? 'verified' : 'unverified'} by admin`,
      supplierName: supplier.name,
      supplierId: supplier.id,
      verified: isVerified,
      adminAction: true
    })
    
    console.log(`🏪 Supplier ${supplier.name} ${isVerified ? 'verified' : 'unverified'} by admin`)
    
    toast.success(`Supplier "${supplier.name}" ${isVerified ? "verified" : "unverified"} successfully!`)
  }

  const handleDeleteSupplier = (id: string) => {
    const supplier = suppliers.find(s => s.id === id)
    
    if (confirm("Are you sure you want to delete this supplier?")) {
      // Delete from global data
      deleteSupplier(id)
      
      // Update local state
      setSuppliers(suppliers.filter((s) => s.id !== id))
      setMaterialPrices(materialPrices.filter((mp) => mp.supplierId !== id))
      
      // Track deletion activity
      if (supplier) {
        RealTimeManager.trackActivity('supplier', 'deleted', {
          message: `Supplier "${supplier.name}" deleted from platform`,
          supplierName: supplier.name,
          supplierId: supplier.id
        })
      }
      
      toast.success("Supplier deleted successfully!")
    }
  }

  const handleUpdatePrice = (id: string, newPrice: string) => {
    setMaterialPrices(materialPrices.map((mp) => (mp.id === id ? { ...mp, price: newPrice } : mp)))
    
    // Track price update activity
    const material = materialPrices.find(mp => mp.id === id)
    if (material) {
      RealTimeManager.trackActivity('supplier', 'price_update', {
        message: `Price updated for ${material.material} from ${material.supplierName}`,
        material: material.material,
        supplierName: material.supplierName,
        oldPrice: material.price,
        newPrice: newPrice
      })
    }
    
    toast.success("Price updated successfully!")
  }

  // Hydration effect
  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // Real-time event listeners
  useEffect(() => {
    if (!isHydrated) return
    
    // Initialize mock data
    RealTimeManager.initializeMockData()
    initializeSuppliers() // Initialize suppliers in localStorage
    
    // Load initial data from localStorage
    setRecentActivities(RealTimeManager.getActivities())
    setAllOrders(RealTimeManager.getAllOrders())
    setLiveStats(RealTimeManager.getLiveStats())
    setSuppliers(getAllSuppliers()) // Load suppliers from localStorage

    const handleActivityUpdate = (event: CustomEvent) => {
      setRecentActivities(prev => [event.detail, ...prev.slice(0, 19)])
    }

    const handleOrderUpdate = (event: CustomEvent) => {
      setAllOrders(prev => [event.detail, ...prev.slice(0, 49)])
    }

    const handleSupplierUpdate = (event: CustomEvent) => {
      console.log("🏪 Admin panel received suppliersUpdated event:", event.detail)
      setSuppliers(getAllSuppliers())
    }

    const handleStatsUpdate = (event: CustomEvent) => {
      setLiveStats(event.detail)
    }

    if (typeof window !== "undefined") {
      window.addEventListener("adminActivityUpdate", handleActivityUpdate as EventListener)
      window.addEventListener("adminOrderUpdate", handleOrderUpdate as EventListener)
      window.addEventListener("suppliersUpdated", handleSupplierUpdate as EventListener)
      window.addEventListener("liveStatsUpdate", handleStatsUpdate as EventListener)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("adminActivityUpdate", handleActivityUpdate as EventListener)
        window.removeEventListener("adminOrderUpdate", handleOrderUpdate as EventListener)
        window.removeEventListener("suppliersUpdated", handleSupplierUpdate as EventListener)
        window.removeEventListener("liveStatsUpdate", handleStatsUpdate as EventListener)
      }
    }
  }, [isHydrated])

  // Auto-refresh every 10 seconds
  useEffect(() => {
    if (!isHydrated) return
    
    const interval = setInterval(() => {
      if (isLive) {
        console.log("🔄 Auto-refresh triggered")
        setRecentActivities(RealTimeManager.getActivities())
        setAllOrders(RealTimeManager.getAllOrders())
        setLiveStats(RealTimeManager.getLiveStats())
        setSuppliers(getAllSuppliers()) // Also refresh suppliers
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [isLive, isHydrated])

  // Manual refresh function
  const handleRefresh = () => {
    console.log("🔄 Manual refresh triggered")
    setRecentActivities(RealTimeManager.getActivities())
    setAllOrders(RealTimeManager.getAllOrders())
    setLiveStats(RealTimeManager.getLiveStats())
    setSuppliers(getAllSuppliers())
    console.log("🏪 Refreshed suppliers:", getAllSuppliers())
    toast.success("Data refreshed!")
  }

  // Test function to add a supplier
  const handleTestSupplier = () => {
    const testSupplier = {
      id: `test-${Date.now()}`,
      name: "Test Supplier Co.",
      email: "test@supplier.com",
      phone: "+91 99999 99999",
      location: "Test City, Test State",
      distance: "0 km",
      rating: 4.0,
      reviews: 0,
      materials: ["Test Materials"],
      priceRange: "₹₹",
      deliverySpeed: "Same day",
      imageUrl: "/images/suppliers/fresh-greens-mart.jpg",
      profileImage: "/images/profile-avatar-1.jpg",
      description: "Test supplier for testing purposes.",
      isVerified: false,
      deliveryInfo: "Test delivery info.",
    }

    addSupplier(testSupplier)
    setSuppliers(prevSuppliers => [...prevSuppliers, testSupplier])
    toast.success("Test supplier added!")
  }

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Admin Panel</h1>
            <p className="text-lg text-supply-text dark:text-gray-300 mt-2">Real-time management dashboard</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {isLive ? 'Live' : 'Paused'}
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsLive(!isLive)}
              className="flex items-center gap-2"
            >
              {isLive ? 'Pause' : 'Resume'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="flex items-center gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={handleTestSupplier}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Test Supplier
            </Button>
          </div>
        </div>

        {/* Live Statistics Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{liveStats.activeUsers}</div>
                  <div className="text-blue-100 text-sm">Active Users</div>
                </div>
                <Users className="h-8 w-8 text-blue-200" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{liveStats.ordersToday}</div>
                  <div className="text-green-100 text-sm">Orders Today</div>
                </div>
                <ShoppingCart className="h-8 w-8 text-green-200" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">₹{liveStats.revenue.toLocaleString()}</div>
                  <div className="text-purple-100 text-sm">Today's Revenue</div>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold">{liveStats.pendingOrders}</div>
                  <div className="text-orange-100 text-sm">Pending Orders</div>
                </div>
                <AlertCircle className="h-8 w-8 text-orange-200" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Real-Time Activity Feed */}
        <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <ActivityIcon className="h-5 w-5" />
              <div className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
                Live Activity Feed
              </div>
            </CardTitle>
            <CardDescription className="text-supply-text dark:text-gray-300">
              Real-time updates from all user activities across the platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {recentActivities.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  No recent activities
                </div>
              ) : (
                recentActivities.slice(0, 10).map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${
                      activity.type === 'order' ? 'bg-blue-500' :
                      activity.type === 'cart' ? 'bg-green-500' :
                      activity.type === 'supplier' ? 'bg-purple-500' :
                      activity.type === 'user' ? 'bg-orange-500' : 'bg-gray-500'
                    }`}></div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 dark:text-white truncate">
                        {activity.data.message}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {activity.type}
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {RealTimeManager.formatTime(activity.timestamp)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Real-Time Orders Dashboard */}
        <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
              <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-blue-500 animate-pulse' : 'bg-gray-400'}`}></div>
              Live Orders Dashboard
            </CardTitle>
            <CardDescription className="text-supply-text dark:text-gray-300">
              Real-time order tracking and management
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-200 dark:border-gray-700">
                  <TableHead className="text-supply-text dark:text-gray-400">Order ID</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Customer</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Supplier</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Status</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Amount</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Time</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {allOrders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-supply-text dark:text-gray-300 py-8">
                      No orders yet
                    </TableCell>
                  </TableRow>
                ) : (
                  allOrders.slice(0, 10).map((order) => (
                    <TableRow key={order.id} className="border-gray-100 dark:border-gray-800">
                      <TableCell className="font-mono text-sm text-gray-900 dark:text-white">{order.id}</TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">{order.userName || 'Guest User'}</TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">{order.supplierName}</TableCell>
                      <TableCell>
                        <Badge className={
                          order.status === 'Delivered' ? 'bg-green-500 text-white' :
                          order.status === 'In Transit' ? 'bg-blue-500 text-white' :
                          order.status === 'Pending' ? 'bg-yellow-500 text-white' :
                          order.status === 'Cancelled' ? 'bg-red-500 text-white' : 'bg-gray-500 text-white'
                        }>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">₹{order.totalAmount}</TableCell>
                      <TableCell className="text-sm text-gray-500 dark:text-gray-400">
                        {RealTimeManager.formatTime(order.orderDate)}
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add New Supplier */}
        <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 dark:text-white flex items-center justify-between">
              Add New Supplier
              <Dialog open={showAddSupplierDialog} onOpenChange={setShowAddSupplierDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-supply-primary text-white hover:bg-supply-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Supplier
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>Add New Supplier</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAddSupplier} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="supplierName" className="text-gray-900 dark:text-white">
                          Supplier Name *
                        </Label>
                        <Input
                          id="supplierName"
                          placeholder="e.g., Green Harvest Co."
                          value={newSupplier.name}
                          onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                          required
                          className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="supplierEmail" className="text-gray-900 dark:text-white">
                          Email Address *
                        </Label>
                        <Input
                          id="supplierEmail"
                          type="email"
                          placeholder="e.g., info@greenharvest.com"
                          value={newSupplier.email}
                          onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
                          required
                          className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="supplierPhone" className="text-gray-900 dark:text-white">
                          Phone Number *
                        </Label>
                        <Input
                          id="supplierPhone"
                          type="tel"
                          placeholder="e.g., +91 98765 43210"
                          value={newSupplier.phone}
                          onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                          required
                          className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="supplierLocation" className="text-gray-900 dark:text-white">
                          Location *
                        </Label>
                        <Input
                          id="supplierLocation"
                          placeholder="e.g., Mumbai, Andheri West"
                          value={newSupplier.location}
                          onChange={(e) => setNewSupplier({ ...newSupplier, location: e.target.value })}
                          required
                          className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="deliverySpeed" className="text-gray-900 dark:text-white">
                          Delivery Speed
                        </Label>
                        <Select
                          value={newSupplier.deliverySpeed}
                          onValueChange={(value) => setNewSupplier({ ...newSupplier, deliverySpeed: value })}
                        >
                          <SelectTrigger className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="30 mins">30 minutes</SelectItem>
                            <SelectItem value="1 hour">1 hour</SelectItem>
                            <SelectItem value="2 hours">2 hours</SelectItem>
                            <SelectItem value="Same day">Same day</SelectItem>
                            <SelectItem value="Next day">Next day</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="priceRange" className="text-gray-900 dark:text-white">
                          Price Range
                        </Label>
                        <Select
                          value={newSupplier.priceRange}
                          onValueChange={(value) => setNewSupplier({ ...newSupplier, priceRange: value })}
                        >
                          <SelectTrigger className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="₹">₹ (Budget)</SelectItem>
                            <SelectItem value="₹₹">₹₹ (Moderate)</SelectItem>
                            <SelectItem value="₹₹₹">₹₹₹ (Premium)</SelectItem>
                            <SelectItem value="₹₹₹₹">₹₹₹₹ (Luxury)</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supplierMaterials" className="text-gray-900 dark:text-white">
                        Materials Offered (comma-separated) *
                      </Label>
                      <Input
                        id="supplierMaterials"
                        placeholder="e.g., Vegetables, Fruits, Spices"
                        value={newSupplier.materials}
                        onChange={(e) => setNewSupplier({ ...newSupplier, materials: e.target.value })}
                        required
                        className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="supplierDescription" className="text-gray-900 dark:text-white">
                        Description
                      </Label>
                      <Textarea
                        id="supplierDescription"
                        placeholder="Brief description of the supplier and their offerings..."
                        value={newSupplier.description}
                        onChange={(e) => setNewSupplier({ ...newSupplier, description: e.target.value })}
                        className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="deliveryInfo" className="text-gray-900 dark:text-white">
                        Delivery Information
                      </Label>
                      <Textarea
                        id="deliveryInfo"
                        placeholder="e.g., Free delivery on orders above ₹500. Same day delivery available."
                        value={newSupplier.deliveryInfo}
                        onChange={(e) => setNewSupplier({ ...newSupplier, deliveryInfo: e.target.value })}
                        className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowAddSupplierDialog(false)}
                        className="flex-1 bg-transparent"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" className="flex-1 bg-supply-primary text-white hover:bg-supply-primary/90">
                        Add Supplier
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </CardTitle>
            <CardDescription className="text-supply-text dark:text-gray-300">
              Register new raw material suppliers to expand your network.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* Manage Suppliers & Prices */}
        <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md mb-8">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 dark:text-white">Manage Suppliers & Prices</CardTitle>
            <CardDescription className="text-supply-text dark:text-gray-300">
              Edit supplier details and update material prices.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-200 dark:border-gray-700">
                  <TableHead className="text-supply-text dark:text-gray-400">Supplier Name</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Material</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Price</TableHead>
                  <TableHead className="text-right text-supply-text dark:text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {materialPrices.map((mp) => (
                  <TableRow key={mp.id} className="border-gray-100 dark:border-gray-800">
                    <TableCell className="font-medium text-gray-900 dark:text-white">{mp.supplierName}</TableCell>
                    <TableCell className="text-supply-text dark:text-gray-300">{mp.material}</TableCell>
                    <TableCell>
                      <Input
                        type="text"
                        value={mp.price}
                        onChange={(e) => handleUpdatePrice(mp.id, e.target.value)}
                        className="w-24 h-8 text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-white border-gray-200 dark:border-gray-700"
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-supply-text hover:bg-gray-100 dark:hover:bg-gray-700 dark:text-gray-400"
                      >
                        <Edit className="h-4 w-4" />
                        <span className="sr-only">Edit Price</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {materialPrices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-supply-text dark:text-gray-300">
                      No material prices to manage.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Verify Suppliers */}
        <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
          <CardHeader>
            <CardTitle className="text-xl text-gray-900 dark:text-white">Verify Suppliers</CardTitle>
            <CardDescription className="text-supply-text dark:text-gray-300">
              Approve or reject supplier registrations.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="border-gray-200 dark:border-gray-700">
                  <TableHead className="text-supply-text dark:text-gray-400">Supplier Name</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Contact</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Location</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Materials</TableHead>
                  <TableHead className="text-supply-text dark:text-gray-400">Status</TableHead>
                  <TableHead className="text-right text-supply-text dark:text-gray-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {suppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="border-gray-100 dark:border-gray-800">
                    <TableCell className="font-medium text-gray-900 dark:text-white">{supplier.name}</TableCell>
                    <TableCell className="text-supply-text dark:text-gray-300">
                      <div>
                        <div>{supplier.email}</div>
                        <div className="text-xs text-muted-foreground">{supplier.phone}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-supply-text dark:text-gray-300">{supplier.location}</TableCell>
                    <TableCell className="text-supply-text dark:text-gray-300">
                      {supplier.materials.slice(0, 2).join(", ")}
                      {supplier.materials.length > 2 && "..."}
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={supplier.isVerified ? "bg-supply-success text-white" : "bg-yellow-500 text-white"}
                      >
                        {supplier.isVerified ? "Verified" : "Pending"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <Switch
                          checked={supplier.isVerified}
                          onCheckedChange={(checked) => handleVerifySupplier(supplier.id, checked)}
                          aria-label={`Toggle verification for ${supplier.name}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDeleteSupplier(supplier.id)}
                          className="h-8 w-8 text-red-500 hover:bg-red-500/10 dark:hover:bg-red-500/20"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete Supplier</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {suppliers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center text-supply-text dark:text-gray-300">
                      No suppliers to verify.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}