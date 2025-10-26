"use client"

import { useState, useEffect } from "react"
import {
  Users,
  ShoppingCart,
  DollarSign,
  Package,
  AlertTriangle,
  TrendingUp,
  Activity as ActivityIcon,
  Eye,
  Edit,
  Trash2,
  Download,
  Filter,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  getAdminStats,
  getAllUsers,
  getAllSuppliers,
  getAllOrders,
  getAllMaterials,
  getLowStockMaterials,
  getRecentActivity,
} from "@/lib/admin-data"
import { getAllSuppliers as getSuppliers } from "@/lib/data"
import { formatCurrency, formatDate } from "@/lib/utils"
import { RealTimeManager, type Activity, type LiveStats } from "@/lib/real-time-manager"

export default function DevAdminPanel() {
  const [searchTerm, setSearchTerm] = useState("")
  const [activeTab, setActiveTab] = useState("overview")
  
  // Real-time state - initialize with SSR-safe values
  const [recentActivities, setRecentActivities] = useState<Activity[]>(RealTimeManager.getActivities())
  const [allOrders, setAllOrders] = useState<any[]>(RealTimeManager.getAllOrders())
  const [liveStats, setLiveStats] = useState<LiveStats>(RealTimeManager.getLiveStats())
  const [isLive, setIsLive] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)

  const stats = getAdminStats()
  const users = getAllUsers()
  const suppliers = getSuppliers() // Use the dynamic suppliers from data.ts
  const orders = getAllOrders()
  const materials = getAllMaterials()
  const lowStockItems = getLowStockMaterials()
  const recentActivity = getRecentActivity()

  // Hydration effect
  useEffect(() => {
    setIsHydrated(true)
  }, [])

  // Real-time event listeners
  useEffect(() => {
    if (!isHydrated) return
    
    // Initialize mock data
    RealTimeManager.initializeMockData()
    
    // Load initial data from localStorage
    setRecentActivities(RealTimeManager.getActivities())
    setAllOrders(RealTimeManager.getAllOrders())
    setLiveStats(RealTimeManager.getLiveStats())

    const handleActivityUpdate = (event: CustomEvent) => {
      setRecentActivities(prev => [event.detail, ...prev.slice(0, 19)])
    }

    const handleOrderUpdate = (event: CustomEvent) => {
      console.log("📥 Dev-Admin received order update:", event.detail)
      setAllOrders(prev => [event.detail, ...prev.slice(0, 49)])
    }

    const handleStatsUpdate = (event: CustomEvent) => {
      setLiveStats(event.detail)
    }

    if (typeof window !== "undefined") {
      window.addEventListener("adminActivityUpdate", handleActivityUpdate as EventListener)
      window.addEventListener("adminOrderUpdate", handleOrderUpdate as EventListener)
      window.addEventListener("liveStatsUpdate", handleStatsUpdate as EventListener)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("adminActivityUpdate", handleActivityUpdate as EventListener)
        window.removeEventListener("adminOrderUpdate", handleOrderUpdate as EventListener)
        window.removeEventListener("liveStatsUpdate", handleStatsUpdate as EventListener)
      }
    }
  }, [isHydrated])

  // Auto-refresh every 10 seconds
  useEffect(() => {
    if (!isHydrated) return
    
    const interval = setInterval(() => {
      if (isLive) {
        setRecentActivities(RealTimeManager.getActivities())
        setAllOrders(RealTimeManager.getAllOrders())
        setLiveStats(RealTimeManager.getLiveStats())
      }
    }, 10000)

    return () => clearInterval(interval)
  }, [isLive, isHydrated])

  // Manual refresh function
  const handleRefresh = () => {
    setRecentActivities(RealTimeManager.getActivities())
    setAllOrders(RealTimeManager.getAllOrders())
    setLiveStats(RealTimeManager.getLiveStats())
  }

  // Test function to simulate an order
  const handleTestOrder = () => {
    const testOrder = {
      id: `TEST-${Date.now()}`,
      supplierId: "1",
      supplierName: "Fresh Greens Mart",
      items: [
        { materialId: "m1", materialName: "Potatoes", quantity: 10, price: 25, unit: "kg" },
        { materialId: "m2", materialName: "Tomatoes", quantity: 5, price: 30, unit: "kg" }
      ],
      status: "Pending" as const,
      totalAmount: 400,
      orderDate: new Date().toISOString(),
      deliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      deliveryAddress: "Test Address, Mumbai",
      paymentMethod: "UPI",
      userName: "Test User",
      userEmail: "test@example.com"
    }

    RealTimeManager.trackOrder(testOrder, 'test-user')
  }

  // Filter functions
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.businessName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredSuppliers = suppliers.filter(
    (supplier) =>
      supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.location.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredOrders = orders.filter(
    (order) =>
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.supplierName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredMaterials = materials.filter(
    (material) =>
      material.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">Developer Admin Panel</h1>
          <p className="text-lg text-supply-text dark:text-gray-300">
            Complete system overview and management dashboard
          </p>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-supply-text dark:text-gray-300">Total Users</CardTitle>
              <Users className="h-4 w-4 text-supply-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalUsers}</div>
              <p className="text-xs text-supply-success">+12% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-supply-text dark:text-gray-300">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-supply-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(stats.totalRevenue)}
              </div>
              <p className="text-xs text-supply-success">+18% from last month</p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-supply-text dark:text-gray-300">Active Orders</CardTitle>
              <ShoppingCart className="h-4 w-4 text-supply-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activeOrders}</div>
              <p className="text-xs text-yellow-600">+5% from yesterday</p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-supply-text dark:text-gray-300">Low Stock Items</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.lowStockItems}</div>
              <p className="text-xs text-red-500">Needs attention</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 bg-white dark:bg-gray-800 rounded-lg p-1">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="live-orders">Live Orders</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="suppliers">Suppliers</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="materials">Materials</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Search Bar */}
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-md">
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </div>
            <Button variant="outline" className="flex items-center gap-2 bg-transparent">
              <Download className="h-4 w-4" />
              Export Data
            </Button>
          </div>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Activity */}
              <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ActivityIcon className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-gray-50 dark:bg-gray-700">
                      <div
                        className={`w-2 h-2 rounded-full mt-2 ${
                          activity.type === "order"
                            ? "bg-supply-primary"
                            : activity.type === "supplier"
                              ? "bg-supply-success"
                              : activity.type === "user"
                                ? "bg-yellow-500"
                                : "bg-gray-400"
                        }`}
                      />
                      <div className="flex-1">
                        <p className="text-sm text-gray-900 dark:text-white">{activity.message}</p>
                        <p className="text-xs text-supply-text dark:text-gray-400">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Low Stock Alert */}
              <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-red-600">
                    <AlertTriangle className="h-5 w-5" />
                    Low Stock Alert
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {lowStockItems.slice(0, 5).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded bg-red-50 dark:bg-red-900/20"
                      >
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">{item.name}</p>
                          <p className="text-sm text-supply-text dark:text-gray-400">
                            Supplier: {suppliers.find((s) => s.id === item.supplierId)?.name}
                          </p>
                        </div>
                        <Badge variant="destructive">{item.availability}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Live Orders Tab */}
          <TabsContent value="live-orders" className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Live Orders Dashboard</h2>
                <p className="text-supply-text dark:text-gray-300">Real-time order tracking and management</p>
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
                  <ActivityIcon className="h-4 w-4" />
                  Refresh
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleTestOrder}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Test Order
                </Button>
              </div>
            </div>

            {/* Live Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{liveStats.ordersToday}</div>
                      <div className="text-blue-100 text-sm">Orders Today</div>
                    </div>
                    <ShoppingCart className="h-8 w-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">₹{liveStats.revenue.toLocaleString()}</div>
                      <div className="text-green-100 text-sm">Today's Revenue</div>
                    </div>
                    <DollarSign className="h-8 w-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{liveStats.pendingOrders}</div>
                      <div className="text-purple-100 text-sm">Pending Orders</div>
                    </div>
                    <AlertTriangle className="h-8 w-8 text-purple-200" />
                  </div>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white border-0">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-2xl font-bold">{liveStats.activeUsers}</div>
                      <div className="text-orange-100 text-sm">Active Users</div>
                    </div>
                    <Users className="h-8 w-8 text-orange-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Live Activity Feed */}
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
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
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {recentActivities.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      No recent activities
                    </div>
                  ) : (
                    recentActivities.slice(0, 15).map((activity) => (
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

            {/* Live Orders Table */}
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-900 dark:text-white">
                  <div className={`w-3 h-3 rounded-full ${isLive ? 'bg-blue-500 animate-pulse' : 'bg-gray-400'}`}></div>
                  Live Orders
                </CardTitle>
                <CardDescription className="text-supply-text dark:text-gray-300">
                  All orders placed across the platform in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-gray-200 dark:border-gray-700">
                      <TableHead className="text-supply-text dark:text-gray-400">Order ID</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Customer</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Supplier</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Items</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Status</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Amount</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Time</TableHead>
                      <TableHead className="text-supply-text dark:text-gray-400">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {allOrders.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-supply-text dark:text-gray-300 py-8">
                          No orders yet. Orders will appear here as users place them.
                        </TableCell>
                      </TableRow>
                    ) : (
                      allOrders.slice(0, 20).map((order) => (
                        <TableRow key={order.id} className="border-gray-100 dark:border-gray-800">
                          <TableCell className="font-mono text-sm text-gray-900 dark:text-white">{order.id}</TableCell>
                          <TableCell className="text-supply-text dark:text-gray-300">{order.userName || 'Guest User'}</TableCell>
                          <TableCell className="text-supply-text dark:text-gray-300">{order.supplierName}</TableCell>
                          <TableCell className="text-supply-text dark:text-gray-300">
                            {order.items?.length || 0} items
                          </TableCell>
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
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Manage all registered users and vendors</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Total Spent</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.name}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{user.businessName}</TableCell>
                        <TableCell>{user.location}</TableCell>
                        <TableCell>{user.totalOrders}</TableCell>
                        <TableCell>{formatCurrency(user.totalSpent)}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              user.status === "Active"
                                ? "bg-supply-success text-white"
                                : user.status === "Inactive"
                                  ? "bg-yellow-500 text-white"
                                  : "bg-red-500 text-white"
                            }
                          >
                            {user.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-500">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Suppliers Tab */}
          <TabsContent value="suppliers">
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <CardHeader>
                <CardTitle>Supplier Management</CardTitle>
                <CardDescription>Manage all suppliers and their performance</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Commission</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSuppliers.map((supplier) => (
                      <TableRow key={supplier.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{supplier.name}</div>
                            <div className="text-sm text-muted-foreground">{supplier.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>{supplier.location}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <span>{supplier.rating}</span>
                            <span className="text-yellow-400">★</span>
                          </div>
                        </TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>-</TableCell>
                        <TableCell>
                          <Badge className="bg-supply-success text-white">-</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-500">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders">
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <CardHeader>
                <CardTitle>Order Management</CardTitle>
                <CardDescription>Track and manage all orders in the system</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">{order.id}</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{order.userName}</div>
                            <div className="text-sm text-muted-foreground">{order.userEmail}</div>
                          </div>
                        </TableCell>
                        <TableCell>{order.supplierName}</TableCell>
                        <TableCell>{order.items.length} items</TableCell>
                        <TableCell>{formatCurrency(order.totalAmount)}</TableCell>
                        <TableCell>
                          <Badge
                            className={
                              order.status === "Delivered"
                                ? "bg-supply-success text-white"
                                : order.status === "In Transit"
                                  ? "bg-supply-primary text-white"
                                  : order.status === "Pending"
                                    ? "bg-yellow-500 text-white"
                                    : "bg-red-500 text-white"
                            }
                          >
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{formatDate(order.orderDate)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon">
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Materials Tab */}
          <TabsContent value="materials">
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <CardHeader>
                <CardTitle>Material Inventory</CardTitle>
                <CardDescription>Monitor all materials and stock levels</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Material</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Supplier</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Stock Status</TableHead>
                      <TableHead>Min Order</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredMaterials.map((material) => (
                      <TableRow key={material.id}>
                        <TableCell className="font-medium">{material.name}</TableCell>
                        <TableCell>{material.category}</TableCell>
                        <TableCell>{suppliers.find((s) => s.id === material.supplierId)?.name}</TableCell>
                        <TableCell>
                          {formatCurrency(material.price)}/{material.unit}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              material.availability === "In Stock"
                                ? "bg-supply-success text-white"
                                : material.availability === "Low Stock"
                                  ? "bg-yellow-500 text-white"
                                  : "bg-red-500 text-white"
                            }
                          >
                            {material.availability}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {material.minOrderQuantity || 1} {material.unit}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="icon">
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="text-red-500">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Revenue Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Total Revenue</span>
                      <span className="font-bold">{formatCurrency(stats.totalRevenue)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Commission Earned</span>
                      <span className="font-bold text-supply-success">{formatCurrency(stats.totalRevenue * 0.05)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Average Order Value</span>
                      <span className="font-bold">{formatCurrency(stats.totalRevenue / stats.totalOrders)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Inventory Analytics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Total Materials</span>
                      <span className="font-bold">{stats.totalMaterials}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>In Stock</span>
                      <span className="font-bold text-supply-success">
                        {materials.filter((m) => m.availability === "In Stock").length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Low Stock</span>
                      <span className="font-bold text-yellow-600">
                        {materials.filter((m) => m.availability === "Low Stock").length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Out of Stock</span>
                      <span className="font-bold text-red-600">
                        {materials.filter((m) => m.availability === "Out of Stock").length}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
