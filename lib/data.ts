import type { Supplier, Material, Order, GroupOrder, User } from "./types"

// Mock user data
export const mockUser: User = {
  id: "user1",
  name: "Priya Sharma",
  email: "priya.sharma@example.com",
  phone: "+91 98765 12345",
  businessName: "Priya's Street Eats",
  location: "Mumbai, Bandra West",
  profileImage: "/images/profile-avatar-1.jpg",
  isAdmin: true,
}

// Mock suppliers data - now using real images
export const mockSuppliers: Supplier[] = [
  {
    id: "1",
    name: "Fresh Greens Mart",
    email: "freshgreens@example.com",
    phone: "+91 98765 43210",
    location: "Mumbai, Bandra West",
    distance: "2.5 km",
    rating: 4.8,
    reviews: 120,
    materials: ["Vegetables", "Fruits", "Herbs"],
    priceRange: "₹₹",
    deliverySpeed: "1-2 hours",
    imageUrl: "/images/suppliers/fresh-greens-mart.jpg",
    profileImage: "/images/profile-avatar-1.jpg",
    description:
      "Fresh Greens Mart is your trusted source for farm-fresh vegetables, fruits, and herbs. We prioritize quality and timely delivery to ensure your street food business thrives.",
    isVerified: true,
    deliveryInfo: "Same-day delivery for orders placed before 2 PM. Minimum order value ₹500.",
  },
  {
    id: "2",
    name: "Spice Route Traders",
    email: "spice@example.com",
    phone: "+91 98765 43211",
    location: "Mumbai, Kurla East",
    distance: "5.1 km",
    rating: 4.5,
    reviews: 85,
    materials: ["Spices", "Pulses", "Grains"],
    priceRange: "₹₹₹",
    deliverySpeed: "Same day",
    imageUrl: "/images/suppliers/spice-route-traders.jpg",
    profileImage: "/images/profile-avatar-2.jpg",
    description:
      "Premium spices and grains sourced directly from farms across India. We ensure authentic flavors for your culinary creations.",
    isVerified: true,
    deliveryInfo: "Free delivery on orders above ₹1000. Same day delivery available.",
  },
  {
    id: "3",
    name: "Oil & Ghee Emporium",
    email: "oils@example.com",
    phone: "+91 98765 43212",
    location: "Mumbai, Andheri West",
    distance: "1.8 km",
    rating: 4.9,
    reviews: 150,
    materials: ["Cooking Oils", "Ghee", "Dairy"],
    priceRange: "₹₹",
    deliverySpeed: "30 mins",
    imageUrl: "/images/suppliers/oil-ghee-emporium.jpg",
    profileImage: "/images/profile-avatar-1.jpg",
    description:
      "Pure and authentic cooking oils and ghee. We maintain the highest quality standards for all our dairy products.",
    isVerified: true,
    deliveryInfo: "Express delivery available. Quality guaranteed or money back.",
  },
]

// Function to add new supplier
export function addSupplier(supplier: Supplier) {
  mockSuppliers.push(supplier)
  
  // Create default materials for new supplier
  const defaultMaterials = [
    {
      id: `m_${supplier.id}_1`,
      name: "Sample Material 1",
      price: 50,
      unit: "kg",
      availability: "In Stock" as const,
      supplierId: supplier.id,
      category: supplier.materials[0] || "General",
      minOrderQuantity: 5,
      imageUrl: "/images/materials/potatoes.jpg",
      description: "Quality material from " + supplier.name,
    },
    {
      id: `m_${supplier.id}_2`,
      name: "Sample Material 2", 
      price: 75,
      unit: "kg",
      availability: "In Stock" as const,
      supplierId: supplier.id,
      category: supplier.materials[0] || "General",
      minOrderQuantity: 3,
      imageUrl: "/images/materials/tomatoes.jpg",
      description: "Premium material from " + supplier.name,
    }
  ]
  
  // Add default materials
  mockMaterials.push(...defaultMaterials)
  
  // Persist to localStorage
  if (typeof window !== "undefined") {
    localStorage.setItem("supplysnap_suppliers", JSON.stringify(mockSuppliers))
    localStorage.setItem("supplysnap_materials", JSON.stringify(mockMaterials))
    console.log("🏪 Suppliers saved to localStorage:", mockSuppliers)
  }
  
  // Dispatch event to notify components of supplier update
  if (typeof window !== "undefined") {
    console.log("🏪 Dispatching suppliersUpdated event:", mockSuppliers)
    window.dispatchEvent(new CustomEvent("suppliersUpdated", { detail: mockSuppliers }))
  }
}

// Function to update supplier verification status
export function updateSupplierVerification(supplierId: string, isVerified: boolean) {
  const supplierIndex = mockSuppliers.findIndex(s => s.id === supplierId)
  if (supplierIndex !== -1) {
    mockSuppliers[supplierIndex].isVerified = isVerified
    
    // Persist to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("supplysnap_suppliers", JSON.stringify(mockSuppliers))
      console.log("🏪 Supplier verification updated in localStorage:", mockSuppliers[supplierIndex])
    }
    
    // Dispatch event to notify components
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("suppliersUpdated", { detail: mockSuppliers }))
    }
  }
}

// Function to delete supplier
export function deleteSupplier(supplierId: string) {
  const supplierIndex = mockSuppliers.findIndex(s => s.id === supplierId)
  if (supplierIndex !== -1) {
    mockSuppliers.splice(supplierIndex, 1)
    // Also remove related materials
    const materialsToRemove = mockMaterials.filter(m => m.supplierId === supplierId)
    materialsToRemove.forEach(material => {
      const materialIndex = mockMaterials.findIndex(m => m.id === material.id)
      if (materialIndex !== -1) {
        mockMaterials.splice(materialIndex, 1)
      }
    })
    
    // Persist to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("supplysnap_suppliers", JSON.stringify(mockSuppliers))
      localStorage.setItem("supplysnap_materials", JSON.stringify(mockMaterials))
      console.log("🏪 Supplier deleted from localStorage")
    }
    
    // Dispatch event to notify components
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("suppliersUpdated", { detail: mockSuppliers }))
    }
  }
}

// Mock materials data
export const mockMaterials: Material[] = [
  // Fresh Greens Mart materials
  {
    id: "m1",
    name: "Potatoes",
    price: 25,
    unit: "kg",
    availability: "In Stock",
    supplierId: "1",
    category: "Vegetables",
    minOrderQuantity: 5,
    imageUrl: "/images/materials/potatoes.jpg",
    description: "Fresh, locally sourced potatoes perfect for street food",
  },
  {
    id: "m2",
    name: "Tomatoes",
    price: 30,
    unit: "kg",
    availability: "In Stock",
    supplierId: "1",
    category: "Vegetables",
    minOrderQuantity: 3,
    imageUrl: "/images/materials/tomatoes.jpg",
    description: "Ripe, juicy tomatoes ideal for cooking and salads",
  },
  {
    id: "m3",
    name: "Onions",
    price: 20,
    unit: "kg",
    availability: "Low Stock",
    supplierId: "1",
    category: "Vegetables",
    minOrderQuantity: 5,
    imageUrl: "/images/materials/onions.jpg",
    description: "Fresh onions with strong flavor, essential for cooking",
  },
  {
    id: "m4",
    name: "Coriander",
    price: 10,
    unit: "bunch",
    availability: "In Stock",
    supplierId: "1",
    category: "Herbs",
    minOrderQuantity: 5,
    imageUrl: "/images/materials/spices.jpg",
    description: "Fresh coriander leaves for garnishing and flavor",
  },
  {
    id: "m5",
    name: "Spinach",
    price: 15,
    unit: "bunch",
    availability: "In Stock",
    supplierId: "1",
    category: "Vegetables",
    minOrderQuantity: 3,
    imageUrl: "/images/materials/tomatoes.jpg",
    description: "Fresh green spinach leaves, rich in nutrients",
  },
  {
    id: "m6",
    name: "Green Chillies",
    price: 40,
    unit: "kg",
    availability: "In Stock",
    supplierId: "1",
    category: "Vegetables",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/spices.jpg",
    description: "Spicy green chillies to add heat to your dishes",
  },

  // Spice Route Traders materials
  {
    id: "m7",
    name: "Red Chilli Powder",
    price: 150,
    unit: "kg",
    availability: "In Stock",
    supplierId: "2",
    category: "Spices",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/spices.jpg",
    description: "Premium red chilli powder with authentic taste",
  },
  {
    id: "m8",
    name: "Turmeric Powder",
    price: 120,
    unit: "kg",
    availability: "In Stock",
    supplierId: "2",
    category: "Spices",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/spices.jpg",
    description: "Pure turmeric powder for authentic Indian cooking",
  },
  {
    id: "m9",
    name: "Cumin Seeds",
    price: 200,
    unit: "kg",
    availability: "In Stock",
    supplierId: "2",
    category: "Spices",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/spices.jpg",
    description: "Aromatic cumin seeds for tempering and flavor",
  },
  {
    id: "m10",
    name: "Basmati Rice",
    price: 80,
    unit: "kg",
    availability: "In Stock",
    supplierId: "2",
    category: "Grains",
    minOrderQuantity: 5,
    imageUrl: "/images/materials/rice.jpg",
    description: "Premium basmati rice with long grains and aroma",
  },
  {
    id: "m11",
    name: "Toor Dal",
    price: 90,
    unit: "kg",
    availability: "Low Stock",
    supplierId: "2",
    category: "Pulses",
    minOrderQuantity: 2,
    imageUrl: "/images/materials/rice.jpg",
    description: "High-quality toor dal for nutritious meals",
  },

  // Oil & Ghee Emporium materials
  {
    id: "m12",
    name: "Sunflower Oil",
    price: 140,
    unit: "L",
    availability: "In Stock",
    supplierId: "3",
    category: "Oils",
    minOrderQuantity: 2,
    imageUrl: "/images/materials/cooking-oil.jpg",
    description: "Pure sunflower oil for healthy cooking",
  },
  {
    id: "m13",
    name: "Mustard Oil",
    price: 160,
    unit: "L",
    availability: "In Stock",
    supplierId: "3",
    category: "Oils",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/cooking-oil.jpg",
    description: "Traditional mustard oil with authentic flavor",
  },
  {
    id: "m14",
    name: "Pure Ghee",
    price: 450,
    unit: "kg",
    availability: "In Stock",
    supplierId: "3",
    category: "Dairy",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/cooking-oil.jpg",
    description: "Pure desi ghee made from fresh cream",
  },
  {
    id: "m15",
    name: "Coconut Oil",
    price: 180,
    unit: "L",
    availability: "In Stock",
    supplierId: "3",
    category: "Oils",
    minOrderQuantity: 1,
    imageUrl: "/images/materials/cooking-oil.jpg",
    description: "Virgin coconut oil for healthy cooking",
  },
]

// Mock orders data
export const mockOrders: Order[] = [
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
  },
]

// Mock group orders data
export const mockGroupOrders: GroupOrder[] = [
  {
    id: "go1",
    materialId: "m1",
    materialName: "Potatoes",
    supplierId: "1",
    supplierName: "Fresh Greens Mart",
    targetQuantity: 200,
    currentQuantity: 120,
    pricePerUnit: 22,
    unit: "kg",
    participants: ["user1", "user2", "user3"],
    deadline: "2024-08-01",
    location: "Mumbai, Bandra",
    status: "Active",
    savings: 3,
  },
  {
    id: "go2",
    materialId: "m7",
    materialName: "Red Chilli Powder",
    supplierId: "2",
    supplierName: "Spice Route Traders",
    targetQuantity: 40,
    currentQuantity: 25,
    pricePerUnit: 140,
    unit: "kg",
    participants: ["user1", "user4"],
    deadline: "2024-08-03",
    location: "Mumbai, Kurla",
    status: "Active",
    savings: 10,
  },
]

// Helper functions
export function getSupplierById(id: string): Supplier | undefined {
  return mockSuppliers.find((supplier) => supplier.id === id)
}

export function getMaterialsBySupplier(supplierId: string): Material[] {
  return mockMaterials.filter((material) => material.supplierId === supplierId)
}

export function getMaterialById(id: string): Material | undefined {
  return mockMaterials.filter((material) => material.id === id)[0]
}

export function getOrdersByUser(): Order[] {
  return mockOrders
}

export function getGroupOrdersByLocation(location: string): GroupOrder[] {
  return mockGroupOrders.filter((order) => order.location.toLowerCase().includes(location.toLowerCase()))
}

export function getAllGroupOrders(): GroupOrder[] {
  return mockGroupOrders
}

// Initialize suppliers in localStorage if not already present
export function initializeSuppliers() {
  if (typeof window !== "undefined") {
    const savedSuppliers = localStorage.getItem("supplysnap_suppliers")
    if (!savedSuppliers) {
      localStorage.setItem("supplysnap_suppliers", JSON.stringify(mockSuppliers))
      localStorage.setItem("supplysnap_materials", JSON.stringify(mockMaterials))
      console.log("🏪 Initialized suppliers in localStorage")
    }
  }
}

export function getAllSuppliers(): Supplier[] {
  // Try to load from localStorage first
  if (typeof window !== "undefined") {
    try {
      const savedSuppliers = localStorage.getItem("supplysnap_suppliers")
      if (savedSuppliers) {
        const parsed = JSON.parse(savedSuppliers)
        console.log("🏪 Loaded suppliers from localStorage:", parsed)
        return parsed
      }
    } catch (error) {
      console.error("Error loading suppliers from localStorage:", error)
    }
  }
  
  // Fallback to mock data
  console.log("🏪 Using mock suppliers data:", mockSuppliers)
  return mockSuppliers
}
