import type { Supplier, Material, Order, User } from "./types"
import { mockSuppliers, mockMaterials, mockUser } from "./data"

// Extended admin data with more comprehensive information
export interface AdminStats {
  totalUsers: number
  totalSuppliers: number
  totalOrders: number
  totalRevenue: number
  activeOrders: number
  pendingSuppliers: number
  totalMaterials: number
  lowStockItems: number
}

export interface AdminOrder extends Order {
  userId: string
  userName: string
  userEmail: string
  profit: number
  commission: number
}

export interface AdminUser extends User {
  joinDate: string
  totalOrders: number
  totalSpent: number
  lastActive: string
  status: "Active" | "Inactive" | "Suspended"
}

export interface AdminSupplier extends Supplier {
  joinDate: string
  totalOrders: number
  totalRevenue: number
  lastActive: string
  status: "Active" | "Inactive" | "Pending" | "Suspended"
  commission: number
}

// Mock admin data
export const adminStats: AdminStats = {
  totalUsers: 1247,
  totalSuppliers: 89,
  totalOrders: 3456,
  totalRevenue: 2847650,
  activeOrders: 156,
  pendingSuppliers: 12,
  totalMaterials: 234,
  lowStockItems: 18,
}

export const adminUsers: AdminUser[] = [
  {
    ...mockUser,
    joinDate: "2024-01-15",
    totalOrders: 45,
    totalSpent: 125000,
    lastActive: "2024-07-28",
    status: "Active",
  },
  {
    id: "user2",
    name: "Raj Kumar",
    email: "raj.kumar@example.com",
    phone: "+91 98765 12346",
    businessName: "Raj's Chaat Corner",
    location: "Delhi, Karol Bagh",
    joinDate: "2024-02-20",
    totalOrders: 32,
    totalSpent: 89000,
    lastActive: "2024-07-27",
    status: "Active",
  },
  {
    id: "user3",
    name: "Meena Devi",
    email: "meena.devi@example.com",
    phone: "+91 98765 12347",
    businessName: "Meena's Street Food",
    location: "Mumbai, Andheri",
    joinDate: "2024-03-10",
    totalOrders: 28,
    totalSpent: 67000,
    lastActive: "2024-07-26",
    status: "Inactive",
  },
]

export const adminSuppliers: AdminSupplier[] = mockSuppliers.map((supplier, index) => ({
  ...supplier,
  joinDate: ["2023-11-15", "2023-12-20", "2024-01-05"][index],
  totalOrders: [156, 89, 203][index],
  totalRevenue: [450000, 280000, 520000][index],
  lastActive: ["2024-07-28", "2024-07-27", "2024-07-28"][index],
  status: "Active" as const,
  commission: [5, 4.5, 6][index],
}))

export const adminOrders: AdminOrder[] = [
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
    userId: "user1",
    userName: "Priya Sharma",
    userEmail: "priya.sharma@example.com",
    profit: 125,
    commission: 62.5,
  },
  {
    id: "ORD002",
    supplierId: "2",
    supplierName: "Spice Route Traders",
    items: [{ materialId: "m7", materialName: "Red Chilli Powder", quantity: 10, price: 150, unit: "kg" }],
    status: "In Transit",
    totalAmount: 1500,
    orderDate: "2024-07-25",
    deliveryDate: "2024-07-28",
    deliveryAddress: "Mumbai, Bandra West",
    paymentMethod: "Bank Transfer",
    userId: "user1",
    userName: "Priya Sharma",
    userEmail: "priya.sharma@example.com",
    profit: 150,
    commission: 75,
  },
  {
    id: "ORD003",
    supplierId: "3",
    supplierName: "Oil & Ghee Emporium",
    items: [{ materialId: "m12", materialName: "Sunflower Oil", quantity: 5, price: 140, unit: "L" }],
    status: "Pending",
    totalAmount: 700,
    orderDate: "2024-07-26",
    deliveryAddress: "Delhi, Karol Bagh",
    paymentMethod: "UPI",
    userId: "user2",
    userName: "Raj Kumar",
    userEmail: "raj.kumar@example.com",
    profit: 70,
    commission: 35,
  },
]

// Admin helper functions
export function getAdminStats(): AdminStats {
  return adminStats
}

export function getAllUsers(): AdminUser[] {
  return adminUsers
}

export function getAllSuppliers(): AdminSupplier[] {
  return adminSuppliers
}

export function getAllOrders(): AdminOrder[] {
  return adminOrders
}

export function getAllMaterials(): Material[] {
  return mockMaterials
}

export function getLowStockMaterials(): Material[] {
  return mockMaterials.filter(
    (material) => material.availability === "Low Stock" || material.availability === "Out of Stock",
  )
}

export function getRecentActivity() {
  return [
    { type: "order", message: "New order #ORD003 placed by Raj Kumar", time: "2 hours ago" },
    { type: "supplier", message: "Fresh Greens Mart updated inventory", time: "4 hours ago" },
    { type: "user", message: "New user Meena Devi registered", time: "6 hours ago" },
    { type: "order", message: "Order #ORD002 shipped", time: "8 hours ago" },
    { type: "system", message: "Daily backup completed", time: "12 hours ago" },
  ]
}
