"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { MapPin, Users, Clock, CheckCircle, Plus, Minus, ShoppingCart, Trash2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"
import { mockGroupOrders, getAllGroupOrders, getMaterialById } from "@/lib/data"
import { RealTimeManager } from "@/lib/real-time-manager"
import { formatCurrency } from "@/lib/utils"
import { CartManager } from "@/lib/cart"
import type { GroupOrder, CartItem } from "@/lib/types"

export default function GroupOrderPage() {
  const [groupOrders, setGroupOrders] = useState<GroupOrder[]>([])
  const [joinQuantity, setJoinQuantity] = useState<Record<string, number>>({})
  const [userParticipation, setUserParticipation] = useState<Record<string, boolean>>({})
  const [cartItems, setCartItems] = useState<CartItem[]>([])

  useEffect(() => {
    // Track group orders page view
    RealTimeManager.trackActivity('user', 'page_view', {
      message: 'User viewed group orders page',
      page: 'group-orders'
    })

    // Load group orders and check user participation
    const orders = getAllGroupOrders()
    setGroupOrders(orders)

    // Check if current user has already joined each order
    const participation: Record<string, boolean> = {}
    orders.forEach((order) => {
      // In a real app, you'd check against actual user ID
      participation[order.id] = order.participants.includes('current-user')
    })
    setUserParticipation(participation)

    // Load cart items
    const cart = CartManager.getCart()
    setCartItems(cart)
  }, [])

  const joinGroupOrder = (orderId: string) => {
    const quantity = joinQuantity[orderId] || 1
    const order = groupOrders.find((o) => o.id === orderId)

    if (!order) return

    if (userParticipation[orderId]) {
      toast.error("You have already joined this group order")
      return
    }

    if (order.status !== "Active") {
      toast.error("This group order is no longer active")
      return
    }

    if (quantity > order.targetQuantity - order.currentQuantity) {
      toast.error("Quantity exceeds available slots")
      return
    }

    const updatedOrders = groupOrders.map((groupOrder) => {
      if (groupOrder.id === orderId) {
        const newCurrentQuantity = Math.min(groupOrder.currentQuantity + quantity, groupOrder.targetQuantity)
        const newStatus: "Active" | "Completed" | "Cancelled" = newCurrentQuantity >= groupOrder.targetQuantity ? "Completed" : "Active"

        return {
          ...groupOrder,
          currentQuantity: newCurrentQuantity,
          status: newStatus,
          participants: [...groupOrder.participants, "current-user"],
        }
      }
      return groupOrder
    })

    setGroupOrders(updatedOrders)

    // Update user participation
    setUserParticipation((prev) => ({
      ...prev,
      [orderId]: true,
    }))

    // Update the data source
    // In a real app, you would make an API call here
    // For now, we'll just update the local state

    // Track group order join activity
    RealTimeManager.trackActivity('order', 'group_join', {
      message: `User joined group order for ${quantity} ${order.unit} of ${order.materialName}`,
      orderId: order.id,
      materialName: order.materialName,
      quantity,
      supplierName: order.supplierName,
      savings: order.savings * quantity
    })

    toast.success(`Successfully joined group order for ${quantity} ${order.unit}!`)
    setJoinQuantity((prev) => ({ ...prev, [orderId]: 1 }))
  }

  const addToCart = (order: GroupOrder) => {
    // Get the material details
    const material = getMaterialById(order.materialId)
    if (!material) {
      toast.error("Material not found")
      return
    }

    // Add to cart with a default quantity of 1
    const cartItem: CartItem = {
      materialId: order.materialId,
      materialName: order.materialName,
      quantity: 1,
      price: order.pricePerUnit,
      unit: order.unit,
      supplierId: order.supplierId,
      supplierName: order.supplierName,
    }

    CartManager.addToCart(cartItem)
    toast.success(`${order.materialName} added to cart!`)
  }

  const removeFromCart = (order: GroupOrder) => {
    CartManager.removeFromCart(order.materialId, order.supplierId)
    toast.success(`${order.materialName} removed from cart!`)
    
    // Update cart items state
    const updatedCart = CartManager.getCart()
    setCartItems(updatedCart)
  }

  const updateJoinQuantity = (orderId: string, quantity: number) => {
    const order = groupOrders.find((o) => o.id === orderId)
    if (!order) return

    const maxQuantity = order.targetQuantity - order.currentQuantity
    const validQuantity = Math.max(1, Math.min(quantity, maxQuantity))

    setJoinQuantity((prev) => ({
      ...prev,
      [orderId]: validQuantity,
    }))
  }

  const getProgress = (current: number, target: number) => (current / target) * 100

  const getTimeRemaining = (deadline: string) => {
    const now = new Date()
    const deadlineDate = new Date(deadline)
    const diffTime = deadlineDate.getTime() - now.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return "Expired"
    if (diffDays === 0) return "Today"
    if (diffDays === 1) return "1 day left"
    return `${diffDays} days left`
  }

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">Group Orders</h1>
        <p className="text-lg text-supply-text dark:text-gray-300 mb-8">
          Join forces with nearby vendors to unlock bulk discounts on raw materials.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Map Placeholder */}
          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
            <CardHeader className="p-4 pb-0">
              <CardTitle className="text-xl text-gray-900 dark:text-white">Nearby Group Orders Map</CardTitle>
              <CardDescription className="text-supply-text dark:text-gray-300">
                Visualize active group orders in your area.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <div className="w-full h-64 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center text-supply-text dark:text-gray-400 relative overflow-hidden">
                <Image
                  src="/images/generic-banner.png"
                  alt="Map placeholder"
                  fill
                  className="object-cover opacity-50"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="text-center text-white">
                    <MapPin className="h-8 w-8 mx-auto mb-2" />
                    <span className="font-medium">Interactive Map Coming Soon!</span>
                    <p className="text-sm mt-1">View group orders by location</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Group Order Statistics */}
          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900 dark:text-white">Group Order Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-4 bg-supply-primary/10 rounded-lg">
                  <div className="text-2xl font-bold text-supply-primary">
                    {groupOrders.filter((o) => o.status === "Active").length}
                  </div>
                  <div className="text-sm text-supply-text dark:text-gray-400">Active Orders</div>
                </div>
                <div className="text-center p-4 bg-green-100 dark:bg-green-900/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {groupOrders.filter((o) => o.status === "Completed").length}
                  </div>
                  <div className="text-sm text-supply-text dark:text-gray-400">Completed</div>
                </div>
              </div>
              <div className="text-center p-4 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  ₹{groupOrders.reduce((total, order) => total + order.savings * order.currentQuantity, 0)}
                </div>
                <div className="text-sm text-supply-text dark:text-gray-400">Total Savings Generated</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Group Orders List */}
        <div className="mt-8 space-y-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Available Group Orders</h2>

          {groupOrders.length === 0 ? (
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
              <CardContent className="text-center py-12">
                <Users className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No group orders available</h3>
                <p className="text-supply-text dark:text-gray-300 mb-6">
                  Check back later for new group ordering opportunities
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {groupOrders.map((order) => (
                <Card
                  key={order.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow"
                >
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Image
                        src={order.materialId === "m1" ? "/images/materials/potatoes.jpg" : 
                              order.materialId === "m7" ? "/images/materials/spices.jpg" : 
                              "/images/materials/potatoes.jpg"}
                        alt={order.materialName}
                        width={80}
                        height={80}
                        className="rounded-lg object-cover"
                      />
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {order.materialName} ({order.targetQuantity} {order.unit})
                            </h3>
                            <p className="text-sm text-supply-text dark:text-gray-300">
                              Supplier: <span className="font-medium">{order.supplierName}</span>
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              className={
                                order.status === "Completed"
                                  ? "bg-supply-success text-white"
                                  : order.status === "Active"
                                    ? "bg-supply-primary text-white"
                                    : "bg-gray-500 text-white"
                              }
                            >
                              {order.status}
                            </Badge>
                            {userParticipation[order.id] && (
                              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400">
                                Joined
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-supply-text dark:text-gray-300">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" /> {order.location}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {order.participants.length} vendors joined
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-4 w-4" />
                            {getTimeRemaining(order.deadline)}
                          </span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-supply-text dark:text-gray-300">Progress</span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {order.currentQuantity}/{order.targetQuantity} {order.unit}
                            </span>
                          </div>
                          <Progress value={getProgress(order.currentQuantity, order.targetQuantity)} className="h-2" />
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <div className="text-sm">
                            <span className="text-supply-text dark:text-gray-300">Price: </span>
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {formatCurrency(order.pricePerUnit)}/{order.unit}
                            </span>
                            <span className="text-supply-success ml-2">
                              Save ₹{order.savings}/{order.unit}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            {order.status === "Completed" ? (
                              <Badge className="bg-supply-success text-white px-3 py-1 rounded-full flex items-center gap-1">
                                <CheckCircle className="h-4 w-4" />
                                Deal Closed
                              </Badge>
                            ) : userParticipation[order.id] ? (
                              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400 px-3 py-1 rounded-full">
                                Already Joined
                              </Badge>
                            ) : (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button className="bg-supply-primary text-white hover:bg-supply-primary/90 rounded-lg shadow-sm hover:shadow-md transition-all">
                                    <Plus className="h-4 w-4 mr-1" />
                                    Join Order
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Join Group Order</DialogTitle>
                                  </DialogHeader>
                                  <div className="space-y-4">
                                    <div>
                                      <h4 className="font-medium">{order.materialName}</h4>
                                      <p className="text-sm text-muted-foreground">
                                        From {order.supplierName} • {formatCurrency(order.pricePerUnit)}/{order.unit}
                                      </p>
                                    </div>
                                    <div>
                                      <Label htmlFor={`quantity-${order.id}`}>Quantity ({order.unit})</Label>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Button
                                          variant="outline"
                                          size="icon"
                                          className="h-8 w-8 bg-transparent"
                                          onClick={() => updateJoinQuantity(order.id, (joinQuantity[order.id] || 1) - 1)}
                                        >
                                          <Minus className="h-3 w-3" />
                                        </Button>
                                        <Input
                                          id={`quantity-${order.id}`}
                                          type="number"
                                          min="1"
                                          max={order.targetQuantity - order.currentQuantity}
                                          value={joinQuantity[order.id] || 1}
                                          onChange={(e) =>
                                            updateJoinQuantity(order.id, Number.parseInt(e.target.value) || 1)
                                          }
                                          className="w-20 text-center"
                                        />
                                        <Button
                                          variant="outline"
                                          size="icon"
                                          className="h-8 w-8 bg-transparent"
                                          onClick={() => updateJoinQuantity(order.id, (joinQuantity[order.id] || 1) + 1)}
                                        >
                                          <Plus className="h-3 w-3" />
                                        </Button>
                                      </div>
                                      <p className="text-xs text-muted-foreground mt-1">
                                        Available: {order.targetQuantity - order.currentQuantity} {order.unit}
                                      </p>
                                    </div>
                                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                                      <div className="flex justify-between text-sm">
                                        <span>Total Cost:</span>
                                        <span className="font-medium">
                                          {formatCurrency((joinQuantity[order.id] || 1) * order.pricePerUnit)}
                                        </span>
                                      </div>
                                      <div className="flex justify-between text-sm text-supply-success">
                                        <span>You Save:</span>
                                        <span className="font-medium">
                                          {formatCurrency((joinQuantity[order.id] || 1) * order.savings)}
                                        </span>
                                      </div>
                                    </div>
                                    <Button
                                      className="w-full bg-supply-primary hover:bg-supply-primary/90"
                                      onClick={() => joinGroupOrder(order.id)}
                                    >
                                      Confirm & Join Order
                                    </Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                            {/* Check if item is in cart */}
                            {cartItems.some(item => item.materialId === order.materialId && item.supplierId === order.supplierId) ? (
                              <Button
                                variant="outline"
                                className="bg-red-50 border-red-500 text-red-500 hover:bg-red-100"
                                onClick={() => removeFromCart(order)}
                              >
                                <Trash2 className="h-4 w-4 mr-1" />
                                Remove
                              </Button>
                            ) : (
                              <Button
                                variant="outline"
                                className="bg-transparent border-supply-primary text-supply-primary hover:bg-supply-primary/10"
                                onClick={() => addToCart(order)}
                              >
                                <ShoppingCart className="h-4 w-4 mr-1" />
                                Add to Cart
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}