"use client"

import { useState, useEffect } from "react"
import { Truck, CheckCircle, XCircle, Clock, RefreshCcw, Eye, Package } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { OrderManager } from "@/lib/order-management"
import { CartManager } from "@/lib/cart"
import { formatCurrency, formatDate } from "@/lib/utils"
import { toast } from "sonner"
import type { Order } from "@/lib/types"

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  useEffect(() => {
    // Load orders from localStorage
    const loadedOrders = OrderManager.getUserOrders()
    setOrders(loadedOrders)
  }, [])

  const handleReorder = (order: Order) => {
    try {
      // Add all items from the order back to cart
      order.items.forEach((item) => {
        CartManager.addToCart({
          materialId: item.materialId,
          materialName: item.materialName,
          quantity: item.quantity,
          price: item.price,
          unit: item.unit,
          supplierId: order.supplierId,
          supplierName: order.supplierName,
        })
      })

      toast.success(`Reordered ${order.items.length} items successfully!`)
    } catch (error) {
      toast.error("Failed to reorder items. Please try again.")
    }
  }

  const handleCancelOrder = (orderId: string) => {
    try {
      OrderManager.cancelOrder(orderId)
      const updatedOrders = OrderManager.getUserOrders()
      setOrders(updatedOrders)
      toast.success("Order cancelled successfully")
    } catch (error) {
      toast.error("Failed to cancel order. Please try again.")
    }
  }

  const getStatusIcon = (status: Order["status"]) => {
    switch (status) {
      case "Delivered":
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case "In Transit":
        return <Truck className="h-4 w-4 text-blue-600" />
      case "Pending":
        return <Clock className="h-4 w-4 text-yellow-600" />
      case "Cancelled":
        return <XCircle className="h-4 w-4 text-red-600" />
      default:
        return <Package className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusColor = (status: Order["status"]) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
      case "In Transit":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400"
      case "Pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400"
      case "Cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400"
    }
  }

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">My Orders</h1>
        <p className="text-lg text-supply-text dark:text-gray-300 mb-8">
          Track your current and past orders, and reorder your favorites.
        </p>

        {orders.length === 0 ? (
          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardContent className="text-center py-12">
              <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No orders yet</h3>
              <p className="text-supply-text dark:text-gray-300 mb-6">Start shopping to see your orders here</p>
              <Button asChild className="bg-supply-primary hover:bg-supply-primary/90">
                <a href="/suppliers">Browse Suppliers</a>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900 dark:text-white">Order History</CardTitle>
              <CardDescription className="text-supply-text dark:text-gray-300">
                View and manage your orders
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-200 dark:border-gray-700">
                    <TableHead className="text-supply-text dark:text-gray-400">Order ID</TableHead>
                    <TableHead className="text-supply-text dark:text-gray-400">Supplier</TableHead>
                    <TableHead className="text-supply-text dark:text-gray-400">Items</TableHead>
                    <TableHead className="text-supply-text dark:text-gray-400">Total</TableHead>
                    <TableHead className="text-supply-text dark:text-gray-400">Status</TableHead>
                    <TableHead className="text-supply-text dark:text-gray-400">Date</TableHead>
                    <TableHead className="text-right text-supply-text dark:text-gray-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => (
                    <TableRow key={order.id} className="border-gray-100 dark:border-gray-800">
                      <TableCell className="font-medium text-gray-900 dark:text-white">#{order.id}</TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">{order.supplierName}</TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">
                        {order.items.length} item{order.items.length !== 1 ? "s" : ""}
                      </TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">
                        {formatCurrency(order.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(order.status)} flex items-center gap-1 w-fit`}>
                          {getStatusIcon(order.status)}
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-supply-text dark:text-gray-300">
                        {formatDate(order.orderDate)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2 justify-end">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(order)}>
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Order Details - #{order.id}</DialogTitle>
                              </DialogHeader>
                              {selectedOrder && (
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h4 className="font-medium mb-2">Order Information</h4>
                                      <div className="space-y-1 text-sm">
                                        <p>
                                          <span className="font-medium">Supplier:</span> {selectedOrder.supplierName}
                                        </p>
                                        <p>
                                          <span className="font-medium">Order Date:</span>{" "}
                                          {formatDate(selectedOrder.orderDate)}
                                        </p>
                                        <p>
                                          <span className="font-medium">Payment:</span> {selectedOrder.paymentMethod}
                                        </p>
                                        {selectedOrder.deliveryDate && (
                                          <p>
                                            <span className="font-medium">Delivery Date:</span>{" "}
                                            {formatDate(selectedOrder.deliveryDate)}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <div>
                                      <h4 className="font-medium mb-2">Delivery Address</h4>
                                      <p className="text-sm">{selectedOrder.deliveryAddress}</p>
                                      {selectedOrder.notes && (
                                        <div className="mt-2">
                                          <h4 className="font-medium mb-1">Notes</h4>
                                          <p className="text-sm text-muted-foreground">{selectedOrder.notes}</p>
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <Separator />
                                  <div>
                                    <h4 className="font-medium mb-3">Order Items</h4>
                                    <div className="space-y-2">
                                      {selectedOrder.items.map((item, index) => (
                                        <div
                                          key={index}
                                          className="flex justify-between items-center p-2 bg-gray-50 dark:bg-gray-800 rounded"
                                        >
                                          <div>
                                            <p className="font-medium">{item.materialName}</p>
                                            <p className="text-sm text-muted-foreground">
                                              {item.quantity} {item.unit} × {formatCurrency(item.price)}
                                            </p>
                                          </div>
                                          <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                                        </div>
                                      ))}
                                    </div>
                                    <Separator className="my-3" />
                                    <div className="flex justify-between items-center font-semibold">
                                      <span>Total Amount</span>
                                      <span>{formatCurrency(selectedOrder.totalAmount)}</span>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleReorder(order)}
                            className="text-supply-primary border-supply-primary hover:bg-supply-primary/10"
                          >
                            <RefreshCcw className="h-4 w-4 mr-1" />
                            Reorder
                          </Button>

                          {order.status === "Pending" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleCancelOrder(order.id)}
                              className="text-red-600 border-red-600 hover:bg-red-50"
                            >
                              Cancel
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
