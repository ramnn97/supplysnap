"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect } from "react"
import {
  Package,
  MapPin,
  Truck,
  Star,
  DollarSign,
  Handshake,
  ClipboardCheck,
  MessageSquare,
  ArrowUp,
  ArrowDown,
  Users,
  TrendingUp,
  Shield,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RealTimeManager } from "@/lib/real-time-manager"

export default function LandingPage() {
  // Track landing page view
  useEffect(() => {
    RealTimeManager.trackActivity('user', 'page_view', {
      message: 'User visited landing page',
      page: 'home',
      timestamp: new Date().toISOString()
    })
  }, [])
  const priceTickerItems = [
    { item: "Tomato", price: "₹18/kg", trend: "down" },
    { item: "Onion", price: "₹26/kg", trend: "up" },
    { item: "Potato", price: "₹22/kg", trend: "stable" },
    { item: "Green Chilli", price: "₹45/kg", trend: "up" },
    { item: "Ginger", price: "₹80/kg", trend: "down" },
    { item: "Garlic", price: "₹120/kg", trend: "up" },
    { item: "Coriander", price: "₹10/bunch", trend: "stable" },
    { item: "Lemon", price: "₹5/piece", trend: "down" },
  ]

  const howItWorksItems = [
    {
      title: "Discover Trusted Sellers",
      description: "Find verified raw material suppliers near you with ease.",
      imageUrl: "/images/hero-supplier.jpg",
    },
    {
      title: "Compare & Join Orders",
      description: "Compare live prices and join group orders for bigger savings.",
      imageUrl: "/images/group-order-vegetables.jpg",
    },
    {
      title: "Get Fast Delivery",
      description: "Receive your fresh ingredients quickly, right to your doorstep.",
      imageUrl: "/images/materials/potatoes.jpg",
    },
    {
      title: "Reorder with a Click",
      description: "Simplify your stock management with quick reorder options.",
      imageUrl: "/images/hero-vendor.jpg",
    },
  ]

  return (
    <div className="flex flex-col min-h-screen bg-supply-background text-supply-text dark:bg-gray-900 dark:text-gray-200">
      <header className="flex items-center justify-between p-4 md:px-6 lg:px-8 border-b border-gray-200 dark:border-gray-700">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-supply-primary">
          <Package className="h-6 w-6" />
          <span>SupplySnap</span>
        </Link>
        <nav className="hidden md:flex items-center gap-4 mx-72">
          <Link href="/suppliers" className="text-sm font-medium hover:text-supply-primary transition-colors">
            Suppliers
          </Link>
          <Link href="/group-orders" className="text-sm font-medium hover:text-supply-primary transition-colors">
            Group Orders
          </Link>
          <Link href="/dashboard" className="text-sm font-medium hover:text-supply-primary transition-colors">
            Dashboard
          </Link>
          <Button variant="ghost" asChild className="text-sm font-medium hover:text-supply-primary transition-colors">
            <Link href="/auth/buyer">Login</Link>
          </Button>
          <Button asChild className="bg-supply-primary text-white hover:bg-supply-primary/90 rounded-lg shadow-md hover:shadow-lg transition-all">
            <Link href="/auth/buyer">Sign Up</Link>
          </Button>
        </nav>
        <div className="md:hidden">{/* Mobile menu trigger would go here */}</div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-4 md:p-6 lg:p-8 text-center w-full max-w-screen-2xl mx-auto">
        {/* Hero Section */}
        <section className="w-full grid md:grid-cols-2 gap-8 md:gap-12 items-center mb-12">
          <div className="space-y-6 text-left flex flex-col justify-center h-full">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight">
              <span className="text-supply-primary">SupplySnap:</span> Your Gateway to Fresh Ingredients.
            </h1>
            <p className="text-base md:text-lg text-supply-text dark:text-gray-300 leading-relaxed">
              Connecting Indian street food vendors with trusted raw material suppliers. Discover, compare, and save on
              quality ingredients.
            </p>
            <Button
              asChild
              className="bg-supply-primary text-white px-6 py-2 text-base rounded-lg shadow-md hover:shadow-lg transition-all hover:bg-supply-primary/90"
            >
              <Link href="/suppliers">Find Trusted Suppliers Now</Link>
            </Button>
          </div>
          <div className="relative rounded-xl overflow-hidden shadow-lg w-full h-96 md:h-[300px] lg:h-[400px]">
            <Image
              src="/images/hero-vendor.jpg"
              alt="Hero Illustration: Vendor and Supplier"
              fill
              style={{ objectFit: 'cover' }}
              className="rounded-xl"
            />
          </div>
        </section>

        {/* Live Price Ticker */}
        <section className="w-full mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-6 text-center">
            Live Mandi Rates
          </h2>
          <div className="relative w-full overflow-hidden rounded-xl shadow-lg bg-mandi-board-bg border-2 border-gray-700">
            <div className="flex animate-scroll-left py-3 px-4 whitespace-nowrap">
              {Array(2)
                .fill(priceTickerItems)
                .flat()
                .map((item, index) => (
                  <div
                    key={index}
                    className="inline-flex items-center mx-6 text-mandi-board-text text-xl font-mono tracking-wide flex-shrink-0"
                  >
                    <span className="font-bold mr-2">{item.item}</span>
                    <span>{item.price}</span>
                    {item.trend === "up" && <ArrowUp className="h-5 w-5 ml-2 text-supply-success" />}
                    {item.trend === "down" && <ArrowDown className="h-5 w-5 ml-2 text-red-500" />}
                    {item.trend === "stable" && <span className="ml-2 text-gray-400">-</span>}
                  </div>
                ))}
            </div>
          </div>
        </section>

        {/* How It Works Carousel (Redesigned with animation) */}
        <section className="mt-16 w-full text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">
            How SupplySnap Works
          </h2>
          <div className="relative w-full overflow-hidden rounded-xl shadow-lg bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700">
            <div className="flex animate-scroll-left py-3 px-4 whitespace-nowrap">
              {Array(2)
                .fill(howItWorksItems)
                .flat()
                .map((item, index) => (
                  <Card
                    key={index}
                    className="inline-flex flex-col items-center justify-center mx-4 p-4 min-w-[240px] max-w-[260px] bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow flex-shrink-0"
                  >
                    <Image
                      src={item.imageUrl || "/placeholder.svg"}
                      alt={item.title}
                      width={64}
                      height={64}
                      className="mb-4 rounded-full object-cover"
                    />
                    <CardTitle className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                      {item.title}
                    </CardTitle>
                    <CardContent className="p-0">
                      <p className="text-sm text-supply-text dark:text-gray-300 text-center">{item.description}</p>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        </section>

        {/* Map of Vendor Hotspots */}
        <section className="mt-16 w-full text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Our Growing Network of Vendors
          </h2>
          <div className="relative w-full h-80 md:h-96 rounded-xl overflow-hidden shadow-lg bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
            <Image
              src="/images/map-mumbai.jpg"
              alt="Map of Vendor Hotspots"
              fill
              style={{ objectFit: 'cover' }}
              className="rounded-xl opacity-70"
            />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative h-full w-full">
                {/* Mumbai Cluster */}
                <div className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <MapPin className="h-8 w-8 text-red-500 fill-red-500" />
                  <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-semibold px-3 py-1 rounded-full shadow-md mt-1">
                    Mumbai: 500+ vendors
                  </div>
                </div>
                {/* Delhi Cluster */}
                <div className="absolute top-1/4 right-1/4 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <MapPin className="h-8 w-8 text-red-500 fill-red-500" />
                  <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-semibold px-3 py-1 rounded-full shadow-md mt-1">
                    Delhi: 450+ vendors
                  </div>
                </div>
                {/* Pune Cluster */}
                <div className="absolute bottom-1/4 left-1/3 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                  <MapPin className="h-8 w-8 text-red-500 fill-red-500" />
                  <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm font-semibold px-3 py-1 rounded-full shadow-md mt-1">
                    Pune: 300+ vendors
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Vendor Story Section */}
        <section className="mt-16 w-full text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Real Stories, Real Impact
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 text-left group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-start gap-4 mb-4">
                  <Image
                    src="/images/vendor-story-1.jpg"
                    alt="Vendor Story 1"
                    width={80}
                    height={80}
                    className="rounded-full object-cover border-2 border-supply-primary"
                  />
                  <div>
                    <p className="text-base italic text-gray-700 dark:text-gray-300 mb-2">
                      "Before SupplySnap, I had to wake up at 4 AM to chase suppliers. Now I just click and order, and
                      my ingredients arrive fresh. It's given me back my mornings!"
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">Meena Devi</p>
                    <p className="text-sm text-supply-text dark:text-gray-400">Chaat Wali, Delhi</p>
                  </div>
                </div>
                <div className="text-sm text-supply-text dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p> 
                    **Journey:** Meena Devi, a veteran street food vendor, struggled with inconsistent supply and early
                    morning market runs.
                  </p>
                  <p>**Impact:** SupplySnap streamlined her sourcing, allowing her more time for family and rest.</p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 text-left group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-start gap-4 mb-4">
                  <Image
                    src="/images/vendor-story-2.jpg"
                    alt="Vendor Story 2"
                    width={80}
                    height={80}
                    className="rounded-full object-cover border-2 border-supply-primary"
                  />
                  <div>
                    <p className="text-base italic text-gray-700 dark:text-gray-300 mb-2">
                      "The live price board and group orders are a game-changer. I'm saving so much on my daily
                      ingredients, which means more profit for my business!"
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">Ravi Kumar</p>
                    <p className="text-sm text-supply-text dark:text-gray-400">Dosa Master, Mumbai</p>
                  </div>
                </div>
                <div className="text-sm text-supply-text dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p>
                    **Journey:** Ravi, a young entrepreneur, was looking for ways to optimize his costs and expand his
                    dosa stall.
                  </p>
                  <p>
                    **Impact:** SupplySnap's cost-saving features helped him increase his margins and invest in new
                    equipment.
                  </p>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 text-left group hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                <div className="flex items-start gap-4 mb-4">
                  <Image
                    src="/images/profile-avatar-2.jpg"
                    alt="Vendor Story 3"
                    width={80}
                    height={80}
                    className="rounded-full object-cover border-2 border-supply-primary"
                  />
                  <div>
                    <p className="text-base italic text-gray-700 dark:text-gray-300 mb-2">
                      "SupplySnap's supplier verification and quality assurance gives me confidence. I know I'm getting
                      the best ingredients for my customers, and that builds trust in my business."
                    </p>
                    <p className="font-semibold text-gray-900 dark:text-white">Sunita Patel</p>
                    <p className="text-sm text-supply-text dark:text-gray-400">Sweets & Snacks, Pune</p>
                  </div>
                </div>
                <div className="text-sm text-supply-text dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <p>
                    **Journey:** Sunita runs a traditional sweets shop and needed reliable suppliers for premium ingredients
                    to maintain her family recipes.
                  </p>
                  <p>
                    **Impact:** SupplySnap's quality verification helped her maintain consistent product quality and
                    expand her customer base.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Features Section */}
        <section className="mt-16 w-full text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">Why Choose SupplySnap?</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-4">
              <CardHeader className="flex flex-col items-center p-0 pb-4">
                <Truck className="h-10 w-10 text-supply-primary mb-4" />
                <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">
                  Verified Suppliers
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-supply-text dark:text-gray-300">
                  Access a network of thoroughly vetted and trusted raw material suppliers.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-4">
              <CardHeader className="flex flex-col items-center p-0 pb-4">
                <DollarSign className="h-10 w-10 text-supply-primary mb-4" />
                <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">
                  Live Price Comparison
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-supply-text dark:text-gray-300">
                  Compare real-time prices from multiple suppliers to get the best deals.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-4">
              <CardHeader className="flex flex-col items-center p-0 pb-4">
                <Handshake className="h-10 w-10 text-supply-primary mb-4" />
                <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">
                  Group Order Savings
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-supply-text dark:text-gray-300">
                  Join bulk orders with other vendors to significantly reduce your procurement costs.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-4">
              <CardHeader className="flex flex-col items-center p-0 pb-4">
                <Star className="h-10 w-10 text-supply-primary mb-4" />
                <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">Ratings & Reviews</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-supply-text dark:text-gray-300">
                  Make informed decisions with transparent supplier ratings and vendor reviews.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-4">
              <CardHeader className="flex flex-col items-center p-0 pb-4">
                <ClipboardCheck className="h-10 w-10 text-supply-primary mb-4" />
                <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">Order Tracking</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-supply-text dark:text-gray-300">
                  Keep an eye on your past and current orders with a clean, intuitive dashboard.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-4">
              <CardHeader className="flex flex-col items-center p-0 pb-4">
                <MessageSquare className="h-10 w-10 text-supply-primary mb-4" />
                <CardTitle className="text-xl font-semibold text-gray-800 dark:text-white">
                  Direct Communication
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-supply-text dark:text-gray-300">
                  Communicate directly with suppliers for custom orders or inquiries.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Authentication Options Section */}
        <section className="w-full text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Join SupplySnap Today
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Buyer Card */}
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-2 border-transparent hover:border-supply-primary/20">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-supply-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="h-8 w-8 text-supply-primary" />
                </div>
                <CardTitle className="text-xl text-gray-900 dark:text-white">I'm a Buyer</CardTitle>
                <CardDescription className="text-supply-text dark:text-gray-300">
                  Street food vendor, restaurant owner, or food business
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="text-sm text-supply-text dark:text-gray-300 space-y-2 text-left">
                  <li className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-supply-primary" />
                    Find verified suppliers near you
                  </li>
                  <li className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-supply-primary" />
                    Compare live prices and save money
                  </li>
                  <li className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-supply-primary" />
                    Fast and reliable delivery
                  </li>
                  <li className="flex items-center gap-2">
                    <Handshake className="h-4 w-4 text-supply-primary" />
                    Join group orders for bulk discounts
                  </li>
                </ul>
                <div className="pt-4 space-y-2">
                  <Button asChild className="w-full bg-supply-primary hover:bg-supply-primary/90">
                    <Link href="/auth/buyer">Sign Up as Buyer</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/auth/buyer">Login</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Seller Card */}
            <Card className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-6 border-2 border-transparent hover:border-supply-primary/20">
              <CardHeader className="text-center pb-4">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="h-8 w-8 text-green-600" />
                </div>
                <CardTitle className="text-xl text-gray-900 dark:text-white">I'm a Supplier</CardTitle>
                <CardDescription className="text-supply-text dark:text-gray-300">
                  Raw material supplier, wholesaler, or distributor
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="text-sm text-supply-text dark:text-gray-300 space-y-2 text-left">
                  <li className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-green-600" />
                    Access to verified buyers network
                  </li>
                  <li className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    Grow your business with new customers
                  </li>
                  <li className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-600" />
                    Secure payments and order management
                  </li>
                  <li className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-600" />
                    Reach buyers in your area
                  </li>
                </ul>
                <div className="pt-4 space-y-2">
                  <Button asChild className="w-full bg-green-600 hover:bg-green-700">
                    <Link href="/auth/seller">Apply as Supplier</Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/auth/seller">Login</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <footer className="w-full text-center py-6">
        © {new Date().getFullYear()} SupplySnap. All rights reserved.
      </footer>
    </div>
  )
}
