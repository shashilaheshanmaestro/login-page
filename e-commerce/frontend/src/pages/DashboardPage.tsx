import { useEffect, useState } from 'react'
import { Package, Tag, Truck, AlertTriangle, TrendingUp, DollarSign, ArrowLeftRight, XCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { dashboardApi } from '@/api/dashboard'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { DashboardSummary } from '@/types'

function KpiCard({ title, value, icon: Icon, sub, color }: {
  title: string; value: string | number; icon: React.ElementType; sub?: string; color?: string
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground leading-tight">{title}</CardTitle>
        <Icon className={`h-4 w-4 shrink-0 ml-1 ${color || 'text-muted-foreground'}`} />
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-xl sm:text-2xl font-bold truncate">{value}</div>
        {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
      </CardContent>
    </Card>
  )
}

const txnTypeBadge = (type: string) => {
  const map: Record<string, 'default' | 'destructive' | 'success' | 'warning' | 'secondary'> = {
    STOCK_IN: 'success', STOCK_OUT: 'destructive', ADJUSTMENT: 'warning', RETURN: 'secondary',
  }
  return <Badge variant={map[type] || 'default'}>{type.replace('_', ' ')}</Badge>
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    dashboardApi.getSummary().then(setData).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-48 text-muted-foreground">Loading...</div>
  )
  if (!data) return <div className="text-destructive">Failed to load dashboard</div>

  const { overview, recentTransactions, lowStockItems, stockByCategory } = data

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold">Dashboard</h1>

      {/* KPI Cards — 2 cols on mobile, 4 on md+ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <KpiCard title="Total Products" value={overview.totalProducts} icon={Package} />
        <KpiCard title="Categories" value={overview.totalCategories} icon={Tag} />
        <KpiCard title="Suppliers" value={overview.totalSuppliers} icon={Truck} />
        <KpiCard title="Transactions" value={overview.totalTransactions} icon={ArrowLeftRight} />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <KpiCard
          title="Inventory Value"
          value={formatCurrency(overview.totalInventoryValue)}
          icon={DollarSign}
          color="text-green-600"
        />
        <KpiCard
          title="Retail Value"
          value={formatCurrency(overview.totalRetailValue)}
          icon={TrendingUp}
          color="text-blue-600"
        />
        <KpiCard
          title="Low Stock"
          value={overview.lowStockProducts}
          icon={AlertTriangle}
          color="text-amber-500"
          sub="below min level"
        />
        <KpiCard
          title="Out of Stock"
          value={overview.outOfStockProducts}
          icon={XCircle}
          color="text-red-500"
          sub="at zero quantity"
        />
      </div>

      {/* Chart + Recent — stacked on mobile, side-by-side on lg+ */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base">Stock Value by Category</CardTitle>
          </CardHeader>
          <CardContent className="px-2 sm:px-6">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stockByCategory} margin={{ top: 0, right: 4, left: -10, bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoryName" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} width={45} />
                <Tooltip formatter={(v: number) => formatCurrency(v)} />
                <Bar dataKey="totalValue" name="Value" fill="hsl(221.2 83.2% 53.3%)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentTransactions.length === 0 && (
                <p className="text-sm text-muted-foreground">No transactions yet.</p>
              )}
              {recentTransactions.map(t => (
                <div key={t.id} className="flex items-center justify-between text-sm gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{t.productName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(t.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-xs text-muted-foreground">×{t.quantity}</span>
                    {txnTypeBadge(t.type)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {lowStockItems.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base text-amber-600 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" /> Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0 sm:p-6 sm:pt-0">
            {/* Mobile: card list */}
            <div className="divide-y sm:hidden">
              {lowStockItems.map(p => (
                <div key={p.id} className="flex items-center justify-between px-4 py-3 gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-sm truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.categoryName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-mono">{p.quantity}<span className="text-muted-foreground">/{p.minStockLevel}</span></span>
                    {p.status === 'OUT_OF_STOCK'
                      ? <Badge variant="destructive">Out</Badge>
                      : <Badge variant="warning">Low</Badge>}
                  </div>
                </div>
              ))}
            </div>
            {/* Desktop: table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground text-left">
                    <th className="pb-2 font-medium">Product</th>
                    <th className="pb-2 font-medium">Category</th>
                    <th className="pb-2 font-medium text-right">Qty</th>
                    <th className="pb-2 font-medium text-right">Min</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map(p => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-2 font-medium">{p.name}</td>
                      <td className="py-2 text-muted-foreground">{p.categoryName}</td>
                      <td className="py-2 text-right font-mono">{p.quantity}</td>
                      <td className="py-2 text-right text-muted-foreground font-mono">{p.minStockLevel}</td>
                      <td className="py-2">
                        {p.status === 'OUT_OF_STOCK'
                          ? <Badge variant="destructive">Out of Stock</Badge>
                          : <Badge variant="warning">Low Stock</Badge>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
