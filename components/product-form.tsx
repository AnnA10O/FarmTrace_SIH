"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2, CheckCircle, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ProductFormData {
  name: string
  farmer: string
  origin: string
  harvestDate: string
  quantity: string
  price: string
  qualityCertification: string
}

export function ProductForm() {
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    farmer: "",
    origin: "",
    harvestDate: "",
    quantity: "",
    price: "",
    qualityCertification: "Standard",
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setSuccess(false)

    try {
      const response = await fetch("http://localhost:3001/api/farmer/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (data.success) {
        setSuccess(true)
        toast({
          title: "Product Created Successfully",
          description: `${formData.name} has been registered on the blockchain.`,
        })

        // Reset form
        setFormData({
          name: "",
          farmer: "",
          origin: "",
          harvestDate: "",
          quantity: "",
          price: "",
          qualityCertification: "Standard",
        })
      } else {
        throw new Error(data.message || "Failed to create product")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create product",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: keyof ProductFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          Register New Product
        </CardTitle>
        <CardDescription>Add a new agricultural product to the blockchain for traceability</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="e.g., Organic Tomatoes"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="farmer">Farmer Name *</Label>
              <Input
                id="farmer"
                value={formData.farmer}
                onChange={(e) => handleInputChange("farmer", e.target.value)}
                placeholder="e.g., John Smith"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="origin">Origin Location *</Label>
              <Input
                id="origin"
                value={formData.origin}
                onChange={(e) => handleInputChange("origin", e.target.value)}
                placeholder="e.g., California, USA"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="harvestDate">Harvest Date *</Label>
              <Input
                id="harvestDate"
                type="date"
                value={formData.harvestDate}
                onChange={(e) => handleInputChange("harvestDate", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity *</Label>
              <Input
                id="quantity"
                value={formData.quantity}
                onChange={(e) => handleInputChange("quantity", e.target.value)}
                placeholder="e.g., 100 kg"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input
                id="price"
                value={formData.price}
                onChange={(e) => handleInputChange("price", e.target.value)}
                placeholder="e.g., $50"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="certification">Quality Certification</Label>
              <Select
                value={formData.qualityCertification}
                onValueChange={(value) => handleInputChange("qualityCertification", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Standard">Standard</SelectItem>
                  <SelectItem value="Organic">Organic</SelectItem>
                  <SelectItem value="Fair Trade">Fair Trade</SelectItem>
                  <SelectItem value="Non-GMO">Non-GMO</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {success && (
            <div className="flex items-center gap-2 p-4 bg-primary/10 rounded-lg">
              <CheckCircle className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-primary">Product registered successfully!</p>
                <p className="text-xs text-muted-foreground">QR code has been generated automatically.</p>
              </div>
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Product...
              </>
            ) : (
              "Register Product"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
