"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, MapPin, Calendar, User, CheckCircle, Package, ArrowRight } from "lucide-react"

interface TraceStep {
  action: string
  holder: string
  location: string
  timestamp: string
}

interface TraceData {
  product: {
    id: string
    name: string
    farmer: string
    origin: string
    harvestDate: string
    currentHolder: string
  }
  traceHistory: TraceStep[]
  verified: boolean
}

export function TraceabilityView() {
  const [productId, setProductId] = useState("")
  const [traceData, setTraceData] = useState<TraceData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleTrace = async () => {
    if (!productId.trim()) return

    setLoading(true)
    setError("")
    setTraceData(null)

    try {
      const response = await fetch(`http://localhost:3001/api/trace/${productId}`)
      const data = await response.json()

      if (data.success) {
        setTraceData(data.data)
      } else {
        setError(data.message || "Product not found")
      }
    } catch (error) {
      setError("Failed to fetch trace data")
    } finally {
      setLoading(false)
    }
  }

  const handleVerify = async () => {
    if (!productId.trim()) return

    setLoading(true)
    try {
      const response = await fetch(`http://localhost:3001/api/trace/${productId}/verify`)
      const data = await response.json()

      if (data.success) {
        setTraceData((prev) => (prev ? { ...prev, verified: data.verified } : null))
      }
    } catch (error) {
      console.error("Verification failed:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            Product Traceability
          </CardTitle>
          <CardDescription>Enter a product ID to view its complete supply chain journey</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              placeholder="Enter Product ID (e.g., PRODUCT_1234567890_abc123def)"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="flex-1"
            />
            <Button onClick={handleTrace} disabled={loading || !productId.trim()}>
              {loading ? "Tracing..." : "Trace Product"}
            </Button>
          </div>
          {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        </CardContent>
      </Card>

      {traceData && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  {traceData.product.name}
                </span>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={handleVerify} disabled={loading}>
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Verify
                  </Button>
                  {traceData.verified && (
                    <Badge className="bg-primary">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </CardTitle>
              <CardDescription>Product ID: {traceData.product.id}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Farmer:</span>
                    <span className="text-sm font-medium">{traceData.product.farmer}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Origin:</span>
                    <span className="text-sm font-medium">{traceData.product.origin}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Harvest Date:</span>
                    <span className="text-sm font-medium">
                      {new Date(traceData.product.harvestDate).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Current Holder:</span>
                    <span className="text-sm font-medium">{traceData.product.currentHolder}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Supply Chain Journey</CardTitle>
              <CardDescription>Complete traceability from farm to current location</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {traceData.traceHistory.map((step, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                        <span className="text-xs font-bold text-primary-foreground">{index + 1}</span>
                      </div>
                      {index < traceData.traceHistory.length - 1 && <div className="w-px h-12 bg-border mt-2"></div>}
                    </div>
                    <div className="flex-1 pb-8">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-foreground">{step.action}</h4>
                        <ArrowRight className="h-4 w-4 text-muted-foreground" />
                        <Badge variant="secondary">{step.holder}</Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3 w-3" />
                          <span>{step.location}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(step.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
