import type { CartItem } from "./types"
import { RealTimeManager } from "./real-time-manager"

// Cart management functions with better error handling and state management
export class CartManager {
  private static STORAGE_KEY = "supplysnap_cart"

  static getCart(): CartItem[] {
    if (typeof window === "undefined") return []
    try {
      const cart = localStorage.getItem(this.STORAGE_KEY)
      return cart ? JSON.parse(cart) : []
    } catch (error) {
      console.error("Error reading cart from localStorage:", error)
      return []
    }
  }

  static addToCart(item: CartItem): void {
    try {
      const cart = this.getCart()
      const existingItemIndex = cart.findIndex(
        (cartItem) => cartItem.materialId === item.materialId && cartItem.supplierId === item.supplierId,
      )

      if (existingItemIndex > -1) {
        // Update existing item quantity
        cart[existingItemIndex].quantity += item.quantity
      } else {
        // Add new item
        cart.push({ ...item })
      }

      this.saveCart(cart)

      // Track cart activity for admin
      RealTimeManager.trackCartActivity('add', {
        message: `User added ${item.quantity} ${item.materialName} from ${item.supplierName} to cart`,
        materialName: item.materialName,
        quantity: item.quantity,
        supplierName: item.supplierName,
        supplierId: item.supplierId,
        price: item.price,
        unit: item.unit
      })

      // Dispatch custom event to notify components
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("cartUpdated", { detail: cart }))
      }
    } catch (error) {
      console.error("Error adding item to cart:", error)
    }
  }

  static updateQuantity(materialId: string, supplierId: string, quantity: number): void {
    try {
      const cart = this.getCart()
      const itemIndex = cart.findIndex((item) => item.materialId === materialId && item.supplierId === supplierId)

      if (itemIndex > -1) {
        const item = cart[itemIndex]
        if (quantity <= 0) {
          cart.splice(itemIndex, 1)
          
          // Track removal activity
          RealTimeManager.trackCartActivity('remove', {
            message: `User removed ${item.materialName} from cart`,
            materialName: item.materialName,
            supplierName: item.supplierName,
            quantity: item.quantity
          })
        } else {
          const oldQuantity = cart[itemIndex].quantity
          cart[itemIndex].quantity = quantity
          
          // Track quantity update activity
          RealTimeManager.trackCartActivity('update', {
            message: `User updated ${item.materialName} quantity from ${oldQuantity} to ${quantity}`,
            materialName: item.materialName,
            supplierName: item.supplierName,
            oldQuantity,
            newQuantity: quantity
          })
        }
        this.saveCart(cart)

        // Dispatch custom event
        if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("cartUpdated", { detail: cart }))
        }
      }
    } catch (error) {
      console.error("Error updating cart quantity:", error)
    }
  }

  static removeFromCart(materialId: string, supplierId: string): void {
    try {
      const cart = this.getCart()
      const itemToRemove = cart.find((item) => item.materialId === materialId && item.supplierId === supplierId)
      
      if (itemToRemove) {
        // Track removal activity
        RealTimeManager.trackCartActivity('remove', {
          message: `User removed ${itemToRemove.materialName} from cart`,
          materialName: itemToRemove.materialName,
          supplierName: itemToRemove.supplierName,
          quantity: itemToRemove.quantity,
          price: itemToRemove.price
        })
      }
      
      const updatedCart = cart.filter((item) => !(item.materialId === materialId && item.supplierId === supplierId))
      this.saveCart(updatedCart)

      // Dispatch custom event
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("cartUpdated", { detail: updatedCart }))
      }
    } catch (error) {
      console.error("Error removing item from cart:", error)
    }
  }

  static clearCart(): void {
    try {
      const cart = this.getCart()
      
      // Track cart clear activity
      if (cart.length > 0) {
        RealTimeManager.trackCartActivity('clear', {
          message: `User cleared cart with ${cart.length} items`,
          itemCount: cart.length,
          totalValue: this.getCartTotal()
        })
      }
      
      this.saveCart([])

      // Dispatch custom event
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("cartUpdated", { detail: [] }))
      }
    } catch (error) {
      console.error("Error clearing cart:", error)
    }
  }

  static getCartTotal(): number {
    try {
      return this.getCart().reduce((total, item) => total + item.price * item.quantity, 0)
    } catch (error) {
      console.error("Error calculating cart total:", error)
      return 0
    }
  }

  static getCartItemCount(): number {
    try {
      return this.getCart().reduce((count, item) => count + item.quantity, 0)
    } catch (error) {
      console.error("Error calculating cart item count:", error)
      return 0
    }
  }

  private static saveCart(cart: CartItem[]): void {
    try {
      if (typeof window !== "undefined") {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(cart))
      }
    } catch (error) {
      console.error("Error saving cart to localStorage:", error)
    }
  }
}
