import { Navbar } from "@/components/navbar"
import { Dashboard } from "@/components/dashboard"
import { ProductForm } from "@/components/product-form"
import { ProductList } from "@/components/product-list"
import { TraceabilityView } from "@/components/traceability-view"
import { QRGenerator } from "@/components/qr-generator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2 text-balance">FarmTrace Dashboard</h1>
          <p className="text-muted-foreground text-lg text-pretty">
            Manage your agricultural products with blockchain-powered traceability
          </p>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="create">Create Product</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="trace">Traceability</TabsTrigger>
            <TabsTrigger value="qr">QR Codes</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <Dashboard />
          </TabsContent>

          <TabsContent value="create">
            <ProductForm />
          </TabsContent>

          <TabsContent value="products">
            <ProductList />
          </TabsContent>

          <TabsContent value="trace">
            <TraceabilityView />
          </TabsContent>

          <TabsContent value="qr">
            <QRGenerator />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
