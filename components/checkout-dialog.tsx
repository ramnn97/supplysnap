"use client"

import { useState } from "react"
import { MapPin, CreditCard, FileText, Truck } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { CartManager } from "@/lib/cart"
import { OrderManager } from "@/lib/order-management"
import type { CartItem, CheckoutData } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"

interface CheckoutDialogProps {
  isOpen: boolean
  onClose: () => void
  cartItems: CartItem[]
  onOrderComplete: () => void
}

export function CheckoutDialog({ isOpen, onClose, cartItems, onOrderComplete }: CheckoutDialogProps) {
  const [checkoutData, setCheckoutData] = useState<CheckoutData>({
    deliveryAddress: "Mumbai, Bandra West", // Default from user profile
    paymentMethod: "UPI",
    notes: "",
    deliveryDate: "",
  })
  const [isProcessing, setIsProcessing] = useState(false)

  const total = CartManager.getCartTotal()
  const deliveryFee = total > 500 ? 0 : 50
  const finalTotal = total + deliveryFee

  // Group items by supplier for display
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

  const handlePlaceOrder = async () => {
    if (!checkoutData.deliveryAddress.trim()) {
      toast.error("Please enter a delivery address")
      return
    }

    setIsProcessing(true)

    try {
      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 2000))

      // Create order
      const order = OrderManager.createOrder(cartItems, checkoutData)

      // Clear cart
      CartManager.clearCart()

      // Show success message
      toast.success(`Order ${order.id} placed successfully! You will receive confirmation shortly.`)

      // Close dialog and refresh
      onClose()
      onOrderComplete()
    } catch (error) {
      toast.error("Failed to place order. Please try again.")
    } finally {
      setIsProcessing(false)
    }
  }

  const getDeliveryDate = () => {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return tomorrow.toISOString().split("T")[0]
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Checkout</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Summary */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Order Summary</h3>
            {Object.entries(supplierGroups).map(([supplierId, group]) => (
              <div key={supplierId} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-supply-primary">{group.supplierName}</h4>
                  <span className="text-sm text-muted-foreground">{formatCurrency(group.subtotal)}</span>
                </div>
                <div className="space-y-2">
                  {group.items.map((item) => (
                    <div key={`${item.materialId}-${item.supplierId}`} className="flex justify-between text-sm">
                      <span>
                        {item.materialName} × {item.quantity} {item.unit}
                      </span>
                      <span>{formatCurrency(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            <Separator />
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCurrency(total)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? "Free" : formatCurrency(deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg">
                <span>Total</span>
                <span>{formatCurrency(finalTotal)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Delivery Information
            </h3>
            <div className="space-y-2">
              <Label htmlFor="address">Delivery Address</Label>
              <Textarea
                id="address"
                placeholder="Enter your complete delivery address"
                value={checkoutData.deliveryAddress}
                onChange={(e) => setCheckoutData((prev: CheckoutData) => ({ ...prev, deliveryAddress: e.target.value }))}
                className="min-h-[80px]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deliveryDate">Preferred Delivery Date</Label>
              <Input
                id="deliveryDate"
                type="date"
                min={getDeliveryDate()}
                value={checkoutData.deliveryDate}
                onChange={(e) => setCheckoutData((prev: CheckoutData) => ({ ...prev, deliveryDate: e.target.value }))}
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Method
            </h3>
            <RadioGroup
              value={checkoutData.paymentMethod}
              onValueChange={(value) => setCheckoutData((prev: CheckoutData) => ({ ...prev, paymentMethod: value }))}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="UPI" id="upi" />
                <Label htmlFor="upi">UPI Payment</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Bank Transfer" id="bank" />
                <Label htmlFor="bank">Bank Transfer</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Cash on Delivery" id="cod" />
                <Label htmlFor="cod">Cash on Delivery</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="Credit Card" id="card" />
                <Label htmlFor="card">Credit/Debit Card</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Special Instructions */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Special Instructions
            </h3>
            <Textarea
              placeholder="Any special delivery instructions or notes for the supplier..."
              value={checkoutData.notes}
              onChange={(e) => setCheckoutData((prev: CheckoutData) => ({ ...prev, notes: e.target.value }))}
              className="min-h-[80px]"
            />
          </div>

          {/* Delivery Info */}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-blue-600 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium text-blue-900 dark:text-blue-100">Delivery Information</p>
                <p className="text-sm text-blue-700 dark:text-blue-200">
                  • Orders will be delivered separately by each supplier
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-200">• Free delivery on orders above ₹500</p>
                <p className="text-sm text-blue-700 dark:text-blue-200">
                  • You will receive tracking information via SMS/WhatsApp
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent" disabled={isProcessing}>
              Cancel
            </Button>
            <Button
              onClick={handlePlaceOrder}
              className="flex-1 bg-supply-primary hover:bg-supply-primary/90"
              disabled={isProcessing || cartItems.length === 0}
            >
              {isProcessing ? "Processing..." : `Place Order - ${formatCurrency(finalTotal)}`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
