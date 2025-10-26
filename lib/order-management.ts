import type { CartItem, Order, OrderItem } from "./types"
import { generateId } from "./utils"
import { RealTimeManager } from "./real-time-manager"

export interface CheckoutData {
  deliveryAddress: string
  paymentMethod: string
  notes?: string
  deliveryDate?: string
}

export class OrderManager {
  private static ORDERS_KEY = "supplysnap_orders"

  static getOrders(): Order[] {
    if (typeof window === "undefined") return []
    try {
      const orders = localStorage.getItem(this.ORDERS_KEY)
      return orders ? JSON.parse(orders) : []
    } catch {
      return []
    }
  }

  static createOrder(cartItems: CartItem[], checkoutData: CheckoutData): Order {
    // Group items by supplier
    const supplierGroups = cartItems.reduce(
      (groups, item) => {
        if (!groups[item.supplierId]) {
          groups[item.supplierId] = {
            supplierId: item.supplierId,
            supplierName: item.supplierName,
            items: [],
          }
        }
        groups[item.supplierId].items.push({
          materialId: item.materialId,
          materialName: item.materialName,
          quantity: item.quantity,
          price: item.price,
          unit: item.unit,
        })
        return groups
      },
      {} as Record<string, { supplierId: string; supplierName: string; items: OrderItem[] }>,
    )

    // Create separate orders for each supplier
    const orders: Order[] = []

    Object.values(supplierGroups).forEach((group) => {
      const totalAmount = group.items.reduce((sum, item) => sum + item.price * item.quantity, 0)

      const order: Order = {
        id: generateId().toUpperCase(),
        supplierId: group.supplierId,
        supplierName: group.supplierName,
        items: group.items,
        status: "Pending",
        totalAmount,
        orderDate: new Date().toISOString().split("T")[0],
        deliveryDate: checkoutData.deliveryDate,
        deliveryAddress: checkoutData.deliveryAddress,
        paymentMethod: checkoutData.paymentMethod,
        notes: checkoutData.notes,
      }

      orders.push(order)
    })

    // Save orders
    const existingOrders = this.getOrders()
    const updatedOrders = [...existingOrders, ...orders]
    this.saveOrders(updatedOrders)

    // Track each order for admin dashboard
    orders.forEach(order => {
      console.log("📦 OrderManager creating order:", order)
      RealTimeManager.trackOrder(order, 'current-user')
      
      // Track checkout activity
      RealTimeManager.trackCartActivity('checkout', {
        message: `User completed checkout with ${order.items.length} items`,
        orderId: order.id,
        itemCount: order.items.length,
        totalAmount: order.totalAmount,
        supplierName: order.supplierName
      }, 'current-user')
    })

    return orders[0] // Return first order for confirmation
  }

  static updateOrderStatus(orderId: string, status: Order["status"]): void {
    const orders = this.getOrders()
    const orderIndex = orders.findIndex(order => order.id === orderId)
    
    if (orderIndex !== -1) {
      const order = orders[orderIndex]
      const oldStatus = order.status
      const updatedOrder = { ...order, status }
      
      orders[orderIndex] = updatedOrder
      this.saveOrders(orders)
      
      // Track order status update
      RealTimeManager.trackActivity('order', 'status_update', {
        message: `Order ${orderId} status updated from ${oldStatus} to ${status}`,
        orderId,
        oldStatus,
        newStatus: status,
        supplierName: order.supplierName,
        totalAmount: order.totalAmount
      }, 'system')
      
      // Update in admin orders tracking
      RealTimeManager.trackOrder(updatedOrder, 'system')
    }
  }

  static cancelOrder(orderId: string): void {
    const orders = this.getOrders()
    const order = orders.find(o => o.id === orderId)
    
    this.updateOrderStatus(orderId, "Cancelled")
    
    // Track cancellation activity
    if (order) {
      RealTimeManager.trackActivity('order', 'cancelled', {
        message: `Order ${orderId} cancelled by user`,
        orderId,
        supplierName: order.supplierName,
        totalAmount: order.totalAmount,
        itemCount: order.items.length
      }, 'current-user')
    }
  }

  private static saveOrders(orders: Order[]): void {
    if (typeof window !== "undefined") {
      localStorage.setItem(this.ORDERS_KEY, JSON.stringify(orders))
    }
  }

  static getOrderById(orderId: string): Order | undefined {
    return this.getOrders().find((order) => order.id === orderId)
  }

  static getUserOrders(): Order[] {
    // In a real app, this would filter by user ID
    return this.getOrders()
  }
}
