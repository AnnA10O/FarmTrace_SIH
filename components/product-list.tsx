"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Package, Search, Calendar, MapPin, User, DollarSign, QrCode } from "lucide-react"

interface Product {
  id: string
  name: string
  farmer: string
  origin: string
  harvestDate: string
  quantity: string
  price: string
  qualityCertification: string
  currentHolder: string
  traceHistory?: Array<{
    action: string
    holder: string
    location: string
    timestamp: string
  }>
}

export function ProductList() {
  const [products, setProducts] = useState<Product[]>([]) // Initialize as empty array
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null) // Add error state
  const [searchTerm, setSearchTerm] = useState("")

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true)
        setError(null) // Reset error state
        
        const response = await fetch("http://localhost:3001/api/farmer/products")
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }
        
        const data = await response.json()

        if (data.success) {
          // Ensure we always set an array
          const productsData = data.data
          if (Array.isArray(productsData)) {
            setProducts(productsData)
          } else {
            console.warn("API returned non-array data:", productsData)
            setProducts([])
          }
        } else {
          // Handle API returning success: false
          console.error("API returned success: false", data)
          setError(data.message || "Failed to fetch products")
          setProducts([])
        }
      } catch (error) {
        console.error("Failed to fetch products:", error)
        setError(error instanceof Error ? error.message : "Failed to fetch products")
        setProducts([]) // Ensure products is always an array
      } finally {
        setLoading(false)
      }
    }
    
    fetchProducts()
  }, [])
    
  // Safe filtering with fallback
  const filteredProducts = (products || []).filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.farmer.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.origin.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const generateQRCode = async (productId: string) => {
    try {
      const response = await fetch(`http://localhost:3001/api/qr/${productId}`)
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      const data = await response.json()

      if (data.success) {
        // Create a download link for the QR code
        const link = document.createElement("a")
        link.href = data.qrCode
        link.download = `qr-${productId}.png`
        link.click()
      } else {
        console.error("QR generation failed:", data)
      }
    } catch (error) {
      console.error("Failed to generate QR code:", error)
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded w-1/3"></div>
              <div className="h-4 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="h-4 bg-muted rounded w-full"></div>
                <div className="h-4 bg-muted rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Package className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium text-destructive mb-2">Error Loading Products</h3>
          <p className="text-muted-foreground text-center mb-4">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search products, farmers, or locations..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Badge variant="secondary">{filteredProducts.length} Products</Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredProducts.map((product) => (
          <Card key={product.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  {product.name}
                </span>
                <Badge variant={product.qualityCertification === "Organic" ? "default" : "secondary"}>
                  {product.qualityCertification}
                </Badge>
              </CardTitle>
              <CardDescription>Product ID: {product.id.slice(-8)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Farmer:</span>
                  <span className="font-medium">{product.farmer}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Origin:</span>
                  <span className="font-medium">{product.origin}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Harvest:</span>
                  <span className="font-medium">{new Date(product.harvestDate).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Price:</span>
                  <span className="font-medium">{product.price}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="text-sm">
                  <span className="text-muted-foreground">Quantity:</span>
                  <span className="font-medium ml-1">{product.quantity}</span>
                </div>
                <Button size="sm" variant="outline" onClick={() => generateQRCode(product.id)}>
                  <QrCode className="h-4 w-4 mr-1" />
                  QR Code
                </Button>
              </div>

              {product.traceHistory && product.traceHistory.length > 1 && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground mb-1">Supply Chain Status:</p>
                  <Badge variant="outline" className="text-xs">
                    {product.traceHistory.length} Transfers
                  </Badge>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProducts.length === 0 && !loading && !error && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Package className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No Products Found</h3>
            <p className="text-muted-foreground text-center">
              {searchTerm ? "Try adjusting your search terms." : "Start by creating your first product."}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}