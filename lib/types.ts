// Core data types for the application
export interface Supplier {
  id: string
  name: string
  email: string
  phone: string
  location: string
  distance: string
  rating: number
  reviews: number
  materials: string[]
  priceRange: string
  deliverySpeed: string
  imageUrl: string
  profileImage: string
  description: string
  isVerified: boolean
  deliveryInfo: string
}

export interface Material {
  id: string
  name: string
  price: number
  unit: string
  availability: "In Stock" | "Low Stock" | "Out of Stock"
  supplierId: string
  category: string
  description?: string
  minOrderQuantity?: number
  imageUrl?: string
}

export interface Order {
  id: string
  supplierId: string
  supplierName: string
  items: OrderItem[]
  status: "Pending" | "Confirmed" | "In Transit" | "Delivered" | "Cancelled"
  totalAmount: number
  orderDate: string
  deliveryDate?: string
  deliveryAddress: string
  paymentMethod: string
  notes?: string
}

export interface OrderItem {
  materialId: string
  materialName: string
  quantity: number
  price: number
  unit: string
}

export interface CartItem {
  materialId: string
  materialName: string
  quantity: number
  price: number
  unit: string
  supplierId: string
  supplierName: string
}

export interface GroupOrder {
  id: string
  materialId: string
  materialName: string
  supplierId: string
  supplierName: string
  targetQuantity: number
  currentQuantity: number
  pricePerUnit: number
  unit: string
  participants: string[]
  deadline: string
  location: string
  status: "Active" | "Completed" | "Cancelled"
  savings: number
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  businessName: string
  location: string
  profileImage?: string
  isAdmin?: boolean
}

export interface CheckoutData {
  deliveryAddress: string
  paymentMethod: string
  notes: string
  deliveryDate: string
}
