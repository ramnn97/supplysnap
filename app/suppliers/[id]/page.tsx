"use client"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Star, MapPin, Phone, Mail, Clock, Plus, Minus, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Input } from "@/components/ui/input"
import { toast } from "sonner"
import { getSupplierById, getMaterialsBySupplier } from "@/lib/data"
import { CartManager } from "@/lib/cart"
import { RealTimeManager } from "@/lib/real-time-manager"
import type { Material } from "@/lib/types"
import { formatCurrency } from "@/lib/utils"

// Material images mapping
const materialImages: Record<string, string> = {
  Potatoes: "/images/materials/potatoes.jpg",
  Tomatoes: "/images/materials/tomatoes.jpg",
  Onions: "/images/materials/onions.jpg",
  "Red Chilli Powder": "/images/materials/spices.jpg",
  "Turmeric Powder": "/images/materials/spices.jpg",
  "Cumin Seeds": "/images/materials/spices.jpg",
  "Basmati Rice": "/images/materials/rice.jpg",
  "Sunflower Oil": "/images/materials/cooking-oil.jpg",
  "Mustard Oil": "/images/materials/cooking-oil.jpg",
  "Pure Ghee": "/images/materials/cooking-oil.jpg",
  "Coconut Oil": "/images/materials/cooking-oil.jpg",
}

export default function SupplierProfilePage({ params }: { params: { id: string } }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [cartItems, setCartItems] = useState(0)

  const supplier = getSupplierById(params.id)
  const materials = getMaterialsBySupplier(params.id)

  useEffect(() => {
    // Track supplier page view
    if (supplier) {
      RealTimeManager.trackSupplierActivity('view', {
        id: supplier.id,
        name: supplier.name,
        location: supplier.location,
        materials: supplier.materials
      })
    }

    const updateCartCount = () => {
      setCartItems(CartManager.getCartItemCount())
    }

    // Initial load
    updateCartCount()

    // Listen for cart updates
    const handleCartUpdate = () => {
      updateCartCount()
    }

    if (typeof window !== "undefined") {
      window.addEventListener("cartUpdated", handleCartUpdate)
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("cartUpdated", handleCartUpdate)
      }
    }
  }, [])

  if (!supplier) {
    return (
      <div className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Supplier Not Found</h1>
          <p className="text-supply-text dark:text-gray-300">The supplier you're looking for doesn't exist.</p>
        </div>
      </div>
    )
  }

  const updateQuantity = (materialId: string, newQuantity: number) => {
    setQuantities((prev) => ({
      ...prev,
      [materialId]: Math.max(0, newQuantity),
    }))
  }

  const addToCart = (material: Material) => {
    const quantity = quantities[material.id] || 1
    const minOrder = material.minOrderQuantity || 1

    if (quantity < minOrder) {
      toast.error(`Minimum order quantity is ${minOrder} ${material.unit}`)
      return
    }

    if (material.availability === "Out of Stock") {
      toast.error("This item is currently out of stock")
      return
    }

    try {
      CartManager.addToCart({
        materialId: material.id,
        materialName: material.name,
        quantity,
        price: material.price,
        unit: material.unit,
        supplierId: supplier.id,
        supplierName: supplier.name,
      })

      // Update local cart count immediately
      setCartItems(CartManager.getCartItemCount())

      toast.success(`Added ${quantity} ${material.unit} of ${material.name} to cart`)

      // Reset quantity
      setQuantities((prev) => ({
        ...prev,
        [material.id]: 0,
      }))
    } catch (error) {
      console.error("Error adding to cart:", error)
      toast.error("Failed to add item to cart. Please try again.")
    }
  }

  const getQuantity = (materialId: string) => quantities[materialId] || 0

  return (
    <div className="flex-1 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        {/* Banner Image */}
        <div className="relative h-48 md:h-64 w-full">
          <Image
            src={supplier.imageUrl || "/placeholder.svg"}
            alt={`${supplier.name} banner`}
            fill
            className="object-cover rounded-t-xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent rounded-t-xl" />
          <div className="absolute bottom-4 left-4 flex items-center gap-4">
            <Image
              src={supplier.profileImage || "/placeholder.svg"}
              alt={`${supplier.name} profile`}
              width={80}
              height={80}
              className="rounded-full border-4 border-white dark:border-gray-800 shadow-md object-cover"
            />
            <div>
              <h1 className="text-3xl font-bold text-white">{supplier.name}</h1>
              {supplier.isVerified && <Badge className="bg-supply-success text-white mt-1">Verified Supplier</Badge>}
            </div>
          </div>
        </div>

        <div className="p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Supplier Info */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-4 text-supply-text dark:text-gray-300">
              <div className="flex items-center gap-1">
                <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-lg">{supplier.rating.toFixed(1)}</span>
                <span className="text-sm">({supplier.reviews} reviews)</span>
              </div>
              <Separator orientation="vertical" className="h-6 bg-gray-200 dark:bg-gray-700" />
              <div className="flex items-center gap-1">
                <MapPin className="h-5 w-5" />
                <span>{supplier.distance} away</span>
              </div>
            </div>

            <p className="text-supply-text dark:text-gray-300 leading-relaxed">{supplier.description}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="shadow-sm bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-900 dark:text-white">Contact Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-supply-text dark:text-gray-300">
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    <span>{supplier.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    <span>{supplier.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{supplier.location}</span>
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-sm bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg text-gray-900 dark:text-white">Delivery Info</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-supply-text dark:text-gray-300">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{supplier.deliverySpeed}</span>
                  </div>
                  <p className="text-sm">{supplier.deliveryInfo}</p>
                </CardContent>
              </Card>
            </div>

            {/* Materials & Ordering */}
            <Card className="shadow-md bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700">
              <CardHeader>
                <CardTitle className="text-xl text-gray-900 dark:text-white">Available Materials</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {materials.map((material) => (
                    <Card key={material.id} className="border border-gray-200 dark:border-gray-700">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <Image
                            src={material.imageUrl || "/images/materials/potatoes.jpg"}
                            alt={material.name}
                            width={60}
                            height={60}
                            className="rounded-lg object-cover"
                          />
                          <div className="flex-1 space-y-2">
                            <div>
                              <h4 className="font-medium text-gray-900 dark:text-white">{material.name}</h4>
                              <p className="text-sm text-supply-text dark:text-gray-300">
                                {formatCurrency(material.price)}/{material.unit}
                              </p>
                              {material.description && (
                                <p className="text-xs text-supply-text dark:text-gray-400 mb-1">
                                  {material.description}
                                </p>
                              )}
                              {material.minOrderQuantity && (
                                <p className="text-xs text-supply-text dark:text-gray-400">
                                  Min order: {material.minOrderQuantity} {material.unit}
                                </p>
                              )}
                            </div>
                            <Badge
                              className={
                                material.availability === "In Stock"
                                  ? "bg-supply-success text-white"
                                  : material.availability === "Low Stock"
                                    ? "bg-yellow-500 text-white"
                                    : "bg-red-500 text-white"
                              }
                            >
                              {material.availability}
                            </Badge>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 bg-transparent"
                                onClick={() => updateQuantity(material.id, getQuantity(material.id) - 1)}
                                disabled={material.availability === "Out of Stock"}
                              >
                                <Minus className="h-3 w-3" />
                              </Button>
                              <Input
                                type="number"
                                value={getQuantity(material.id)}
                                onChange={(e) => updateQuantity(material.id, Number.parseInt(e.target.value) || 0)}
                                className="w-16 h-7 text-center text-xs"
                                min="0"
                                disabled={material.availability === "Out of Stock"}
                              />
                              <Button
                                variant="outline"
                                size="icon"
                                className="h-7 w-7 bg-transparent"
                                onClick={() => updateQuantity(material.id, getQuantity(material.id) + 1)}
                                disabled={material.availability === "Out of Stock"}
                              >
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                            <Button
                              size="sm"
                              className="w-full bg-supply-primary hover:bg-supply-primary/90 text-xs"
                              onClick={() => addToCart(material)}
                              disabled={material.availability === "Out of Stock" || getQuantity(material.id) === 0}
                            >
                              <ShoppingCart className="h-3 w-3 mr-1" />
                              Add to Cart
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Order Summary */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="shadow-md bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 sticky top-4">
              <CardHeader>
                <CardTitle className="text-xl text-gray-900 dark:text-white">Quick Order</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-supply-primary">{materials.length}</div>
                  <div className="text-sm text-supply-text dark:text-gray-400">Materials Available</div>
                </div>
                <Separator />
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Delivery Speed:</span>
                    <span className="font-medium">{supplier.deliverySpeed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Price Range:</span>
                    <span className="font-medium">{supplier.priceRange}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Rating:</span>
                    <span className="font-medium flex items-center gap-1">
                      <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                      {supplier.rating}
                    </span>
                  </div>
                </div>
                <Button
                  className="w-full bg-supply-primary text-white hover:bg-supply-primary/90"
                  onClick={() => {
                    const firstMaterial = materials[0]
                    if (firstMaterial) {
                      updateQuantity(firstMaterial.id, firstMaterial.minOrderQuantity || 1)
                    }
                  }}
                >
                  Start Quick Order
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
