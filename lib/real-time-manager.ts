import type { Order, CartItem } from "./types"
import { generateId } from "./utils"

export interface Activity {
  id: string
  type: 'order' | 'cart' | 'supplier' | 'user' | 'system'
  action: string
  data: any
  timestamp: string
  userId?: string
}

export interface LiveStats {
  activeUsers: number
  ordersToday: number
  cartAbandonments: number
  revenue: number
  totalSuppliers: number
  pendingOrders: number
}

export class RealTimeManager {
  private static instance: RealTimeManager
  private static ACTIVITY_KEY = "supplysnap_activities"
  private static ORDERS_KEY = "supplysnap_all_orders"
  private static CART_ACTIVITY_KEY = "supplysnap_cart_activities"
  private static STATS_KEY = "supplysnap_live_stats"

  static getInstance(): RealTimeManager {
    if (!RealTimeManager.instance) {
      RealTimeManager.instance = new RealTimeManager()
    }
    return RealTimeManager.instance
  }

  // Track all user activities
  static trackActivity(type: Activity['type'], action: string, data: any, userId: string = 'current-user') {
    const activity: Activity = {
      id: generateId(),
      type,
      action,
      data,
      timestamp: new Date().toISOString(),
      userId
    }
    
    const activities = this.getActivities()
    activities.unshift(activity)
    // Keep last 100 activities
    this.saveActivities(activities.slice(0, 100))
    
    // Update live stats
    this.updateLiveStats(type, action, data)
    
    // Dispatch event for real-time updates
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("adminActivityUpdate", { detail: activity }))
      window.dispatchEvent(new CustomEvent("liveStatsUpdate", { detail: this.getLiveStats() }))
    }
  }

  // Track all orders across the platform
  static trackOrder(order: Order, userId: string = 'current-user') {
    const orders = this.getAllOrders()
    orders.unshift(order)
    this.saveAllOrders(orders)
    
    // Track as activity
    this.trackActivity('order', 'created', {
      message: `New order ${order.id} placed for ₹${order.totalAmount}`,
      orderId: order.id,
      supplierName: order.supplierName,
      totalAmount: order.totalAmount,
      status: order.status
    }, userId)
    
    if (typeof window !== "undefined") {
      console.log("🚀 Dispatching adminOrderUpdate event:", order)
      window.dispatchEvent(new CustomEvent("adminOrderUpdate", { detail: order }))
    }
  }

  // Track cart activities
  static trackCartActivity(action: string, data: any, userId: string = 'current-user') {
    const cartActivity = {
      id: generateId(),
      action, // 'add', 'remove', 'update', 'checkout', 'abandon'
      data,
      timestamp: new Date().toISOString(),
      userId
    }
    
    const activities = this.getCartActivities()
    activities.unshift(cartActivity)
    this.saveCartActivities(activities.slice(0, 50))
    
    // Track as main activity
    this.trackActivity('cart', action, {
      message: data.message || `${action} cart activity`,
      ...data
    }, userId)
    
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("adminCartUpdate", { detail: cartActivity }))
    }
  }

  // Track supplier interactions
  static trackSupplierActivity(action: string, supplierData: any, userId: string = 'current-user') {
    this.trackActivity('supplier', action, {
      message: `${action} supplier: ${supplierData.name}`,
      supplierId: supplierData.id,
      supplierName: supplierData.name,
      ...supplierData
    }, userId)
  }

  // Update live statistics
  private static updateLiveStats(type: Activity['type'], action: string, data: any) {
    const stats = this.getLiveStats()
    const today = new Date().toISOString().split('T')[0]
    
    switch (type) {
      case 'order':
        if (action === 'created') {
          stats.ordersToday++
          stats.revenue += data.totalAmount || 0
          if (data.status === 'Pending') {
            stats.pendingOrders++
          }
        } else if (action === 'status_update') {
          if (data.newStatus === 'Delivered') {
            stats.pendingOrders = Math.max(0, stats.pendingOrders - 1)
          }
        }
        break
      case 'cart':
        if (action === 'abandon') {
          stats.cartAbandonments++
        }
        break
      case 'user':
        if (action === 'login' || action === 'view') {
          stats.activeUsers++
        }
        break
    }
    
    this.saveLiveStats(stats)
  }

  // Get live statistics
  static getLiveStats(): LiveStats {
    if (typeof window === "undefined") {
      // Return consistent values for SSR
      return {
        activeUsers: 23,
        ordersToday: 8,
        cartAbandonments: 3,
        revenue: 15750,
        totalSuppliers: 3,
        pendingOrders: 2
      }
    }
    
    try {
      const stats = localStorage.getItem(this.STATS_KEY)
      if (stats) {
        const parsed = JSON.parse(stats)
        // Reset daily stats if it's a new day
        const today = new Date().toISOString().split('T')[0]
        const lastUpdate = localStorage.getItem('supplysnap_last_stats_update')
        if (lastUpdate !== today) {
          const resetStats = {
            ...parsed,
            ordersToday: 0,
            revenue: 0,
            cartAbandonments: 0
          }
          this.saveLiveStats(resetStats)
          localStorage.setItem('supplysnap_last_stats_update', today)
          return resetStats
        }
        return parsed
      }
    } catch (error) {
      console.error("Error reading live stats:", error)
    }
    
    return {
      activeUsers: Math.floor(Math.random() * 50) + 20, // Mock active users
      ordersToday: 0,
      cartAbandonments: 0,
      revenue: 0,
      totalSuppliers: 0,
      pendingOrders: 0
    }
  }

  // Get all activities
  static getActivities(): Activity[] {
    if (typeof window === "undefined") {
      // Return consistent mock activities for SSR
      return [
        {
          id: '1',
          type: 'order',
          action: 'created',
          data: { message: 'New order ORD001 placed for ₹1,250', orderId: 'ORD001', supplierName: 'Fresh Greens Mart', totalAmount: 1250 },
          timestamp: new Date(Date.now() - 5 * 60000).toISOString(),
          userId: 'user1'
        },
        {
          id: '2',
          type: 'cart',
          action: 'add',
          data: { message: 'User added 10kg Potatoes from Fresh Greens Mart to cart', materialName: 'Potatoes', quantity: 10 },
          timestamp: new Date(Date.now() - 10 * 60000).toISOString(),
          userId: 'user2'
        }
      ]
    }
    try {
      const activities = localStorage.getItem(this.ACTIVITY_KEY)
      return activities ? JSON.parse(activities) : []
    } catch {
      return []
    }
  }

  // Get all orders
  static getAllOrders(): Order[] {
    if (typeof window === "undefined") {
      // Return consistent mock orders for SSR
      return [
        {
          id: "ORD001",
          supplierId: "1",
          supplierName: "Fresh Greens Mart",
          items: [{ materialId: "m1", materialName: "Potatoes", quantity: 50, price: 25, unit: "kg" }],
          status: "Delivered",
          totalAmount: 1250,
          orderDate: "2024-07-20",
          deliveryDate: "2024-07-20",
          deliveryAddress: "Mumbai, Bandra West",
          paymentMethod: "UPI",
        }
      ]
    }
    try {
      const orders = localStorage.getItem(this.ORDERS_KEY)
      return orders ? JSON.parse(orders) : []
    } catch {
      return []
    }
  }

  // Get cart activities
  static getCartActivities(): any[] {
    if (typeof window === "undefined") return []
    try {
      const activities = localStorage.getItem(this.CART_ACTIVITY_KEY)
      return activities ? JSON.parse(activities) : []
    } catch {
      return []
    }
  }

  // Save methods
  private static saveActivities(activities: Activity[]): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.ACTIVITY_KEY, JSON.stringify(activities))
    }
  }

  private static saveAllOrders(orders: Order[]): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders))
    }
  }

  private static saveCartActivities(activities: any[]): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.CART_ACTIVITY_KEY, JSON.stringify(activities))
    }
  }

  private static saveLiveStats(stats: LiveStats): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.STATS_KEY, JSON.stringify(stats))
    }
  }

  // Utility methods
  static formatTime(timestamp: string): string {
    // For SSR, return a consistent value to avoid hydration mismatch
    if (typeof window === "undefined") {
      return "5m ago"
    }
    
    const date = new Date(timestamp)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    return `${diffDays}d ago`
  }

  // Initialize with some mock data for demo
  static initializeMockData() {
    if (typeof window === "undefined") return
    
    // Only initialize if no data exists
    if (!localStorage.getItem(this.ACTIVITY_KEY)) {
      const mockActivities: Activity[] = [
        {
          id: '1',
          type: 'order',
          action: 'created',
          data: { message: 'New order ORD001 placed for ₹1,250', orderId: 'ORD001', supplierName: 'Fresh Greens Mart', totalAmount: 1250 },
          timestamp: new Date(Date.now() - 5 * 60000).toISOString(), // 5 minutes ago
          userId: 'user1'
        },
        {
          id: '2',
          type: 'cart',
          action: 'add',
          data: { message: 'User added 10kg Potatoes from Fresh Greens Mart to cart', materialName: 'Potatoes', quantity: 10 },
          timestamp: new Date(Date.now() - 10 * 60000).toISOString(), // 10 minutes ago
          userId: 'user2'
        },
        {
          id: '3',
          type: 'supplier',
          action: 'view',
          data: { message: 'User viewed supplier: Spice Route Traders', supplierName: 'Spice Route Traders' },
          timestamp: new Date(Date.now() - 15 * 60000).toISOString(), // 15 minutes ago
          userId: 'user3'
        },
        {
          id: '4',
          type: 'order',
          action: 'status_update',
          data: { message: 'Order ORD002 status updated to In Transit', orderId: 'ORD002', newStatus: 'In Transit' },
          timestamp: new Date(Date.now() - 20 * 60000).toISOString(), // 20 minutes ago
          userId: 'system'
        },
        {
          id: '5',
          type: 'cart',
          action: 'checkout',
          data: { message: 'User completed checkout with 3 items', itemCount: 3, totalAmount: 750 },
          timestamp: new Date(Date.now() - 25 * 60000).toISOString(), // 25 minutes ago
          userId: 'user1'
        }
      ]
      
      this.saveActivities(mockActivities)
    }

    // Initialize live stats
    if (!localStorage.getItem(this.STATS_KEY)) {
      const initialStats: LiveStats = {
        activeUsers: 23,
        ordersToday: 8,
        cartAbandonments: 3,
        revenue: 15750,
        totalSuppliers: 3,
        pendingOrders: 2
      }
      this.saveLiveStats(initialStats)
    }
  }
}
