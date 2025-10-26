"use client"

import { useState } from "react"
import Link from "next/link"
import { Package, Eye, EyeOff, ArrowLeft, User, Mail, Phone, MapPin, Building, Truck, FileText, TrendingUp, Users, Shield } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "sonner"

export default function SellerAuthPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [agreeToTerms, setAgreeToTerms] = useState(false)
  const [businessType, setBusinessType] = useState("wholesaler")
  
  // Mock data for demo purposes
  const mockSellerData = {
    firstName: "Rajesh",
    lastName: "Kumar",
    businessName: "Fresh Greens Mart",
    email: "rajesh@freshgreens.com",
    phone: "+91 98765 43210",
    location: "Mumbai, Bandra West",
    businessType: "wholesaler",
    description: "We are a trusted supplier of fresh vegetables, fruits, and herbs. With over 10 years of experience in the industry, we provide high-quality produce directly from farms to street food vendors and restaurants.",
    password: "password123"
  }

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsLoading(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    toast.success("Login successful!")
    setIsLoading(false)
    // Redirect to supplier dashboard
    window.location.href = "/admin"
  }

  const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    
    if (!agreeToTerms) {
      toast.error("Please agree to the terms and conditions")
      return
    }
    
    if (!businessType) {
      toast.error("Please select your business type")
      return
    }
    
    setIsLoading(true)
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    toast.success("Supplier account created successfully! We'll review your application.")
    setIsLoading(false)
    // Redirect to supplier onboarding
    window.location.href = "/admin"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-supply-primary/5 to-supply-primary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Back to Home */}
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-supply-primary hover:text-supply-primary/80 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>

        {/* Logo and Title */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-2xl text-supply-primary mb-2">
            <Package className="h-8 w-8" />
            SupplySnap
          </Link>
          <p className="text-supply-text dark:text-gray-300">For Raw Material Suppliers</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Supplier Authentication</CardTitle>
            <CardDescription>
              Join our network of verified suppliers and grow your business
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              {/* Login Form */}
              <TabsContent value="login" className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="Enter your email"
                        className="pl-10"
                        defaultValue={mockSellerData.email}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        className="pl-10 pr-10"
                        defaultValue={mockSellerData.password}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="remember" />
                      <Label htmlFor="remember" className="text-sm">Remember me</Label>
                    </div>
                    <Link href="/forgot-password" className="text-sm text-supply-primary hover:underline">
                      Forgot password?
                    </Link>
                  </div>
                  <Button type="submit" className="w-full bg-supply-primary hover:bg-supply-primary/90" disabled={isLoading}>
                    {isLoading ? "Signing in..." : "Sign In"}
                  </Button>
                </form>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full">
                  <Mail className="mr-2 h-4 w-4" />
                  Continue with Google
                </Button>
              </TabsContent>

              {/* Sign Up Form */}
              <TabsContent value="signup" className="space-y-4">
                <form onSubmit={handleSignup} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="signup-firstname">First Name</Label>
                      <Input id="signup-firstname" placeholder="John" defaultValue={mockSellerData.firstName} required />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="signup-lastname">Last Name</Label>
                      <Input id="signup-lastname" placeholder="Doe" defaultValue={mockSellerData.lastName} required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-business">Business Name</Label>
                    <div className="relative">
                      <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="signup-business" placeholder="Your Supply Company Name" className="pl-10" defaultValue={mockSellerData.businessName} required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="signup-email" type="email" placeholder="john@supplier.com" className="pl-10" defaultValue={mockSellerData.email} required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="signup-phone" type="tel" placeholder="+91 98765 43210" className="pl-10" defaultValue={mockSellerData.phone} required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-location">Business Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input id="signup-location" placeholder="Mumbai, Bandra West" className="pl-10" defaultValue={mockSellerData.location} required />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="business-type">Business Type</Label>
                      <Select value={businessType} onValueChange={setBusinessType} defaultValue={mockSellerData.businessType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your business type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wholesaler">Wholesaler</SelectItem>
                        <SelectItem value="distributor">Distributor</SelectItem>
                        <SelectItem value="farmer">Farmer/Producer</SelectItem>
                        <SelectItem value="importer">Importer</SelectItem>
                        <SelectItem value="manufacturer">Manufacturer</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-description">Business Description</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Textarea
                        id="signup-description"
                        placeholder="Describe your business, products, and experience..."
                        className="pl-10 min-h-[80px]"
                        defaultValue={mockSellerData.description}
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        className="pl-10 pr-10"
                        defaultValue={mockSellerData.password}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox 
                      id="terms" 
                      checked={agreeToTerms}
                      onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
                    />
                    <Label htmlFor="terms" className="text-sm">
                      I agree to the{" "}
                      <Link href="/terms" className="text-supply-primary hover:underline">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="text-supply-primary hover:underline">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>
                  
                  <Button type="submit" className="w-full bg-supply-primary hover:bg-supply-primary/90" disabled={isLoading}>
                    {isLoading ? "Creating Account..." : "Apply as Supplier"}
                  </Button>
                </form>
                
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
                  </div>
                </div>
                
                <Button variant="outline" className="w-full">
                  <Mail className="mr-2 h-4 w-4" />
                  Continue with Google
                </Button>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Benefits for Suppliers */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-lg">Why Join SupplySnap?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-start gap-3">
              <Truck className="h-5 w-5 text-supply-primary mt-0.5" />
              <div>
                <h4 className="font-medium">Verified Buyers</h4>
                <p className="text-sm text-muted-foreground">Connect with authentic street food vendors and restaurants</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <TrendingUp className="h-5 w-5 text-supply-primary mt-0.5" />
              <div>
                <h4 className="font-medium">Growth Opportunities</h4>
                <p className="text-sm text-muted-foreground">Access new markets and expand your customer base</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-supply-primary mt-0.5" />
              <div>
                <h4 className="font-medium">Secure Payments</h4>
                <p className="text-sm text-muted-foreground">Get paid on time with our secure payment system</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Switch to Buyer */}
        <div className="text-center mt-6">
          <p className="text-sm text-supply-text dark:text-gray-300">
            Looking to buy supplies?{" "}
            <Link href="/auth/buyer" className="text-supply-primary hover:underline font-medium">
              Sign up as a Buyer
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
