"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Leaf, Package, TrendingUp, QrCode, Users, MapPin } from "lucide-react"

interface DashboardStats {
  totalProducts: number
  activeTraces: number
  qrCodesGenerated: number
  recentActivity: Array<{
    id: string
    action: string
    product: string
    timestamp: string
  }>
}

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    activeTraces: 0,
    qrCodesGenerated: 0,
    recentActivity: [],
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/farmer/products")
        const data = await response.json()

        if (data.success) {
          const products = data.data || []
          setStats({
            totalProducts: products.length,
            activeTraces: products.filter((p: any) => p.traceHistory?.length > 1).length,
            qrCodesGenerated: products.length, // Assuming each product has a QR code
            recentActivity: products.slice(0, 5).map((p: any) => ({
              id: p.id,
              action: "Product Created",
              product: p.name,
              timestamp: p.harvestDate || new Date().toISOString(),
            })),
          })
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const statCards = [
    {
      title: "Total Products",
      value: stats.totalProducts,
      description: "Products registered on blockchain",
      icon: Package,
      color: "text-primary",
    },
    {
      title: "Active Traces",
      value: stats.activeTraces,
      description: "Products with supply chain activity",
      icon: TrendingUp,
      color: "text-secondary",
    },
    {
      title: "QR Codes Generated",
      value: stats.qrCodesGenerated,
      description: "QR codes created for traceability",
      icon: QrCode,
      color: "text-accent",
    },
  ]

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="space-y-2">
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-8 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-4 bg-muted rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              Recent Activity
            </CardTitle>
            <CardDescription>Latest product registrations and transfers</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-foreground">{activity.action}</p>
                      <p className="text-sm text-muted-foreground">{activity.product}</p>
                    </div>
                    <Badge variant="secondary">{new Date(activity.timestamp).toLocaleDateString()}</Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No recent activity</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>Common tasks for managing your products</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <Leaf className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-sm font-medium">Register New Product</p>
                  <p className="text-xs text-muted-foreground">Add a new product to the blockchain</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <QrCode className="h-5 w-5 text-secondary" />
                <div>
                  <p className="text-sm font-medium">Generate QR Code</p>
                  <p className="text-xs text-muted-foreground">Create QR codes for product verification</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                <TrendingUp className="h-5 w-5 text-accent" />
                <div>
                  <p className="text-sm font-medium">Track Supply Chain</p>
                  <p className="text-xs text-muted-foreground">Monitor product journey and transfers</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
