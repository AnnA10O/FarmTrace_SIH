"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { QrCode, Download, Search, Package } from "lucide-react"

interface QRCodeData {
  productId: string
  qrCode: string
  verificationUrl: string
}

export function QRGenerator() {
  const [productId, setProductId] = useState("")
  const [qrData, setQrData] = useState<QRCodeData | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const generateQR = async () => {
    if (!productId.trim()) return

    setLoading(true)
    setError("")
    setQrData(null)

    try {
      const response = await fetch(`http://localhost:3001/api/qr/${productId}`)
      const data = await response.json()

      if (data.success) {
        setQrData({
          productId,
          qrCode: data.qrCode,
          verificationUrl: data.verificationUrl || `http://localhost:3000/verify/${productId}`,
        })
      } else {
        setError(data.message || "Failed to generate QR code")
      }
    } catch (error) {
      setError("Failed to generate QR code")
    } finally {
      setLoading(false)
    }
  }

  const downloadQR = () => {
    if (!qrData) return

    const link = document.createElement("a")
    link.href = qrData.qrCode
    link.download = `qr-${qrData.productId}.png`
    link.click()
  }

  const scanQR = async (qrCodeData: string) => {
    try {
      const response = await fetch("http://localhost:3001/api/qr/scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ qrData: qrCodeData }),
      })

      const data = await response.json()

      if (data.success) {
        // Handle successful scan
        console.log("QR scan result:", data)
      }
    } catch (error) {
      console.error("QR scan failed:", error)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <QrCode className="h-5 w-5 text-primary" />
            QR Code Generator
          </CardTitle>
          <CardDescription>Generate QR codes for product verification and traceability</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Input
              placeholder="Enter Product ID"
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="flex-1"
            />
            <Button onClick={generateQR} disabled={loading || !productId.trim()}>
              {loading ? "Generating..." : "Generate QR"}
            </Button>
          </div>
          {error && <p className="text-sm text-destructive mt-2">{error}</p>}
        </CardContent>
      </Card>

      {qrData && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                QR Code Preview
              </CardTitle>
              <CardDescription>QR code for product: {qrData.productId}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-center">
                <div className="p-4 bg-white rounded-lg border">
                  <img src={qrData.qrCode || "/placeholder.svg"} alt="Product QR Code" className="w-48 h-48" />
                </div>
              </div>
              <div className="flex justify-center">
                <Button onClick={downloadQR} className="w-full max-w-xs">
                  <Download className="h-4 w-4 mr-2" />
                  Download QR Code
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>QR Code Information</CardTitle>
              <CardDescription>Details about the generated QR code</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Product ID</label>
                  <p className="text-sm font-mono bg-muted p-2 rounded mt-1">{qrData.productId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Verification URL</label>
                  <p className="text-sm font-mono bg-muted p-2 rounded mt-1 break-all">{qrData.verificationUrl}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    <QrCode className="h-3 w-3 mr-1" />
                    PNG Format
                  </Badge>
                  <Badge variant="secondary">256x256 pixels</Badge>
                </div>
              </div>

              <div className="pt-4 border-t">
                <h4 className="text-sm font-medium mb-2">Usage Instructions</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Print on product packaging</li>
                  <li>• Scan to verify authenticity</li>
                  <li>• Access complete traceability data</li>
                  <li>• Share with consumers for transparency</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-5 w-5 text-primary" />
            QR Code Scanner
          </CardTitle>
          <CardDescription>Scan QR codes to verify product authenticity</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <QrCode className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">QR Scanner</h3>
            <p className="text-muted-foreground mb-4">
              Use your device camera to scan QR codes for instant product verification
            </p>
            <Button variant="outline">
              <Search className="h-4 w-4 mr-2" />
              Open Camera Scanner
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
