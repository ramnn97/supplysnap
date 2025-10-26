"use client"

import { useState, useEffect } from "react"
import { ShoppingCart, Plus, Minus, Trash2, Package, Users, Clock, MapPin } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { CheckoutDialog } from "@/components/checkout-dialog"
import { CartManager } from "@/lib/cart"
import type { CartItem, GroupOrder } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { getAllGroupOrders } from "@/lib/data"

export function CartSidebar() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [activeTab, setActiveTab] = useState("cart")
  const [groupOrders, setGroupOrders] = useState<GroupOrder[]>([])
  const [userParticipation, setUserParticipation] = useState<Record<string, boolean>>({})

  // Load cart and group orders on mount and listen for updates
  useEffect(() => {
    const loadCart = () => {
      const cart = CartManager.getCart()
      setCartItems(cart)
    }

    const loadGroupOrders = () => {
      const orders = getAllGroupOrders()
      setGroupOrders(orders)
      
      // Check if current user has already joined each order
      const participation: Record<string, boolean> = {}
      orders.forEach((order) => {
        // In a real app, you'd check against actual user ID
        participation[order.id] = order.participants.includes('current-user')
      })
      setUserParticipation(participation)
    }

    // Initial load
    loadCart()
    loadGroupOrders()

    // Listen for cart updates
    const handleCartUpdate = (event: CustomEvent) => {
      setCartItems([...event.detail])
    }

    if (typeof window !== "undefined") {
      window.addEventListener("cartUpdated", handleCartUpdate as EventListener)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("cartUpdated", handleCartUpdate as EventListener)
      }
    }
  }, [])

  // Update cart items when component mounts
  useEffect(() => {
    const cart = CartManager.getCart()
    setCartItems(cart)
  }, [])

  const joinGroupOrder = (orderId: string) => {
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

    setGroupOrders((prev) =>
      prev.map((groupOrder) => {
        if (groupOrder.id === orderId) {
          const newCurrentQuantity = groupOrder.currentQuantity + 1
          const newStatus = newCurrentQuantity >= groupOrder.targetQuantity ? "Completed" : "Active"

          return {
            ...groupOrder,
            currentQuantity: newCurrentQuantity,
            status: newStatus,
            participants: [...groupOrder.participants, "current-user"],
          }
        }
        return groupOrder
      }),
    )

    // Update user participation
    setUserParticipation((prev) => ({
      ...prev,
      [orderId]: true,
    }))

    toast.success(`Successfully joined group order for ${order.materialName}!`)
  }

  const leaveGroupOrder = (orderId: string) => {
    const order = groupOrders.find((o) => o.id === orderId)
    if (!order) return

    if (!userParticipation[orderId]) {
      toast.error("You haven't joined this group order")
      return
    }

    setGroupOrders((prev) =>
      prev.map((groupOrder) => {
        if (groupOrder.id === orderId) {
          const newCurrentQuantity = Math.max(0, groupOrder.currentQuantity - 1)
          const newStatus = groupOrder.status === "Completed" && newCurrentQuantity < groupOrder.targetQuantity ? "Active" : groupOrder.status

          return {
            ...groupOrder,
            currentQuantity: newCurrentQuantity,
            status: newStatus,
            participants: groupOrder.participants.filter(p => p !== "current-user"),
          }
        }
        return groupOrder
      }),
    )

    // Update user participation
    setUserParticipation((prev) => ({
      ...prev,
      [orderId]: false,
    }))

    toast.success(`Left group order for ${order.materialName}`)
  }

  const updateQuantity = (materialId: string, supplierId: string, quantity: number) => {
    CartManager.updateQuantity(materialId, supplierId, quantity)
    if (quantity <= 0) {
      toast.success("Item removed from cart")
    }
  }

  const removeItem = (materialId: string, supplierId: string) => {
    CartManager.removeFromCart(materialId, supplierId)
    toast.success("Item removed from cart")
  }

  const clearCart = () => {
    CartManager.clearCart()
    toast.success("Cart cleared")
  }

  const handleOrderComplete = () => {
    setCartItems([])
    setIsOpen(false)
    toast.success("Order placed successfully!")
  }

  const total = CartManager.getCartTotal()
  const itemCount = CartManager.getCartItemCount()
  
  // Ensure consistent rendering between server and client
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  // Group items by supplier
  const supplierGroups = cartItems.reduce(
    (groups, item) => {
      if (!groups[item.supplierId]) {
        groups[item.supplierId] = {
          supplierName: item.supplierName,
          items: [],
          subtotal: 0,
        }
      }
      groups[item.supplierId].items.push(item)
      groups[item.supplierId].subtotal += item.price * item.quantity
      return groups
    },
    {} as Record<string, { supplierName: string; items: CartItem[]; subtotal: number }>,
  )

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <div className="relative">
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" className="bg-transparent">
              <ShoppingCart className="h-4 w-4" />
            </Button>
          </SheetTrigger>
          {mounted && itemCount > 0 && (
            <span className="absolute -top-2 -right-2 h-5 w-5 rounded-full flex items-center justify-center bg-supply-primary text-white text-xs">
              {itemCount}
            </span>
          )}
        </div>
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5" />
                Shopping Cart ({mounted ? itemCount : 0} items)
              </span>
              {cartItems.length > 0 && activeTab === "cart" && (
                <Button variant="ghost" size="sm" onClick={clearCart}>
                  Clear All
                </Button>
              )}
            </SheetTitle>
          </SheetHeader>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="cart" className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4" />
                Cart ({mounted ? itemCount : 0})
              </TabsTrigger>
              <TabsTrigger value="groups" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Group Orders
              </TabsTrigger>
            </TabsList>

            <TabsContent value="cart" className="mt-4">
              <div className="space-y-4">
                {cartItems.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">Your cart is empty</h3>
                    <p className="text-sm text-muted-foreground mb-4">Browse our suppliers and add items to get started</p>
                    <Button onClick={() => setIsOpen(false)} className="bg-supply-primary hover:bg-supply-primary/90">
                      Continue Shopping
                    </Button>
                  </div>
                ) : (
              <>
                <div className="space-y-4 max-h-[50vh] overflow-y-auto">
                  {Object.entries(supplierGroups).map(([supplierId, group]) => (
                    <div key={supplierId} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-supply-primary">{group.supplierName}</h4>
                        <span className="text-sm font-medium">{formatCurrency(group.subtotal)}</span>
                      </div>
                      <div className="space-y-3">
                        {group.items.map((item) => (
                          <div key={`${item.materialId}-${item.supplierId}`} className="flex items-center gap-3">
                            <div className="flex-1">
                              <h5 className="font-medium text-sm">{item.materialName}</h5>
                              <p className="text-xs text-muted-foreground">
                                {formatCurrency(item.price)}/{item.unit}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 bg-transparent"
                                onClick={() => updateQuantity(item.materialId, item.supplierId, item.quantity - 1)}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <span className="w-8 text-center text-sm">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 bg-transparent"
                                onClick={() => updateQuantity(item.materialId, item.supplierId, item.quantity + 1)}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                                onClick={() => removeItem(item.materialId, item.supplierId)}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Subtotal ({mounted ? itemCount : 0} items)</span>
                      <span>{formatCurrency(mounted ? total : 0)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Delivery Fee</span>
                      <span>{mounted && total > 500 ? "Free" : "₹50"}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg border-t pt-2">
                      <span>Total</span>
                      <span>{formatCurrency(mounted ? total + (total > 500 ? 0 : 50) : 50)}</span>
                    </div>
                  </div>

                  {mounted && total < 500 && (
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        Add {formatCurrency(500 - total)} more for free delivery!
                      </p>
                    </div>
                  )}

                  <Button
                    className="w-full bg-supply-primary hover:bg-supply-primary/90"
                    onClick={() => setShowCheckout(true)}
                  >
                    Proceed to Checkout
                  </Button>
                </div>
              </>
            )}
              </div>
            </TabsContent>

            <TabsContent value="groups" className="mt-4">
              <div className="space-y-4">
                {groupOrders.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-muted-foreground mb-2">No group orders available</h3>
                    <p className="text-sm text-muted-foreground mb-4">Join group orders to save money on bulk purchases</p>
                    <Button onClick={() => setIsOpen(false)} className="bg-supply-primary hover:bg-supply-primary/90">
                      Browse Suppliers
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[60vh] overflow-y-auto">
                    {groupOrders.map((order) => {
                      const progressPercentage = (order.currentQuantity / order.targetQuantity) * 100
                      const isJoined = userParticipation[order.id] || false // Check if user has joined
                      
                      return (
                        <Card key={order.id} className="hover:shadow-md transition-shadow">
                          <CardHeader className="pb-3">
                            <div className="flex items-start justify-between">
                              <div>
                                <CardTitle className="text-lg">{order.materialName}</CardTitle>
                                <CardDescription className="flex items-center gap-1 mt-1">
                                  <MapPin className="h-3 w-3" />
                                  {order.location}
                                </CardDescription>
                              </div>
                              <Badge variant={order.status === "Active" ? "default" : "secondary"}>
                                {order.status}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Progress</span>
                              <span className="font-medium">
                                {order.currentQuantity}/{order.targetQuantity} {order.unit}
                              </span>
                            </div>
                            <Progress value={progressPercentage} className="h-2" />
                            
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Price per unit</p>
                                <p className="font-semibold text-lg text-green-600">
                                  {formatCurrency(order.pricePerUnit)}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Save ₹{order.savings}/{order.unit}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Deadline</p>
                                <p className="font-semibold">
                                  {new Date(order.deadline).toLocaleDateString()}
                                </p>
                              </div>
                            </div>

                            <div className="flex gap-2">
                              {isJoined ? (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="flex-1"
                                  onClick={() => leaveGroupOrder(order.id)}
                                >
                                  Leave Order
                                </Button>
                              ) : (
                                <Button
                                  size="sm"
                                  className="flex-1 bg-green-600 hover:bg-green-700"
                                  onClick={() => joinGroupOrder(order.id)}
                                  disabled={order.status !== "Active"}
                                >
                                  Join Order
                                </Button>
                              )}
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                            </div>
                          </CardContent>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </SheetContent>
      </Sheet>

      <CheckoutDialog
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        cartItems={cartItems}
        onOrderComplete={handleOrderComplete}
      />
    </>
  )
}
