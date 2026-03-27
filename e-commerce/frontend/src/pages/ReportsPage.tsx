import { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { reportsApi } from '@/api/dashboard'
import { formatCurrency } from '@/lib/utils'

export default function ReportsPage() {
  const [lowStock, setLowStock] = useState<any>(null)
  const [invValue, setInvValue] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      reportsApi.getLowStock(),
      reportsApi.getInventoryValue(),
    ]).then(([ls, iv]) => {
      setLowStock(ls)
      setInvValue(iv)
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-48 text-muted-foreground">Loading...</div>
  )

  return (
    <div className="space-y-4 md:space-y-6">
      <h1 className="text-xl sm:text-2xl font-bold">Reports</h1>

      {/* Inventory Value Summary */}
      {invValue && (
        <>
          {/* 2-col on mobile, 4-col on md+ */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs text-muted-foreground">Cost Value</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><div className="text-lg sm:text-xl font-bold">{formatCurrency(invValue.summary.totalCostValue)}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs text-muted-foreground">Retail Value</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><div className="text-lg sm:text-xl font-bold">{formatCurrency(invValue.summary.totalRetailValue)}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs text-muted-foreground">Potential Profit</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><div className="text-lg sm:text-xl font-bold text-green-600">{formatCurrency(invValue.summary.totalPotentialProfit)}</div></CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-1 pt-4 px-4"><CardTitle className="text-xs text-muted-foreground">Profit Margin</CardTitle></CardHeader>
              <CardContent className="px-4 pb-4"><div className="text-lg sm:text-xl font-bold">{invValue.summary.profitMargin}%</div></CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm sm:text-base">Inventory Value by Category</CardTitle>
            </CardHeader>
            <CardContent className="px-2 sm:px-6">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={invValue.byCategory} margin={{ top: 0, right: 4, left: -10, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="categoryName" tick={{ fontSize: 10 }} angle={-30} textAnchor="end" interval={0} />
                  <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} width={42} />
                  <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  <Bar dataKey="costValue" name="Cost" fill="hsl(221.2 83.2% 53.3%)" radius={[4,4,0,0]} />
                  <Bar dataKey="retailValue" name="Retail" fill="hsl(142 71% 45%)" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>

              {/* Mobile: card list per category */}
              <div className="space-y-2 mt-4 sm:hidden">
                {invValue.byCategory.map((c: any) => (
                  <div key={c.categoryId} className="flex items-center justify-between p-2 rounded-lg bg-muted/40 text-sm">
                    <div>
                      <p className="font-medium">{c.categoryName}</p>
                      <p className="text-xs text-muted-foreground">{c.productCount} products · qty {c.totalQuantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(c.retailValue)}</p>
                      <p className="text-xs text-green-600">{formatCurrency(c.potentialProfit)} profit</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop: table */}
              <div className="hidden sm:block overflow-x-auto mt-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-left">
                      <th className="pb-2 font-medium">Category</th>
                      <th className="pb-2 font-medium text-right">Products</th>
                      <th className="pb-2 font-medium text-right">Total Qty</th>
                      <th className="pb-2 font-medium text-right">Cost Value</th>
                      <th className="pb-2 font-medium text-right">Retail Value</th>
                      <th className="pb-2 font-medium text-right">Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invValue.byCategory.map((c: any) => (
                      <tr key={c.categoryId} className="border-b last:border-0">
                        <td className="py-2 font-medium">{c.categoryName}</td>
                        <td className="py-2 text-right font-mono">{c.productCount}</td>
                        <td className="py-2 text-right font-mono">{c.totalQuantity}</td>
                        <td className="py-2 text-right">{formatCurrency(c.costValue)}</td>
                        <td className="py-2 text-right">{formatCurrency(c.retailValue)}</td>
                        <td className="py-2 text-right text-green-600">{formatCurrency(c.potentialProfit)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Low Stock Report */}
      {lowStock && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2">
              Low Stock Report
              <Badge variant="warning">{lowStock.totalItems} items</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Summary — 3-col on all sizes but smaller on mobile */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
              <div className="text-center p-2 sm:p-3 rounded-lg bg-muted">
                <div className="text-lg sm:text-xl font-bold text-red-600">{lowStock.outOfStock}</div>
                <div className="text-xs text-muted-foreground">Out of Stock</div>
              </div>
              <div className="text-center p-2 sm:p-3 rounded-lg bg-muted">
                <div className="text-lg sm:text-xl font-bold text-amber-600">{lowStock.lowStock}</div>
                <div className="text-xs text-muted-foreground">Low Stock</div>
              </div>
              <div className="text-center p-2 sm:p-3 rounded-lg bg-muted">
                <div className="text-sm sm:text-base font-bold truncate">{formatCurrency(lowStock.totalEstimatedRestockCost)}</div>
                <div className="text-xs text-muted-foreground">Est. Restock</div>
              </div>
            </div>

            {/* Mobile: card list */}
            <div className="space-y-2 sm:hidden">
              {lowStock.items.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between p-2 rounded-lg border text-sm gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium truncate">{p.name}</p>
                    <p className="text-xs text-muted-foreground">{p.supplierName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-mono">
                      {p.quantity}<span className="text-muted-foreground">/{p.minStockLevel}</span>
                    </span>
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
                    <th className="pb-2 font-medium">SKU</th>
                    <th className="pb-2 font-medium">Supplier</th>
                    <th className="pb-2 font-medium text-right">Qty</th>
                    <th className="pb-2 font-medium text-right">Min</th>
                    <th className="pb-2 font-medium text-right">Deficit</th>
                    <th className="pb-2 font-medium text-right">Est. Restock</th>
                    <th className="pb-2 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStock.items.map((p: any) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="py-2 font-medium">{p.name}</td>
                      <td className="py-2 font-mono text-xs text-muted-foreground">{p.sku}</td>
                      <td className="py-2 text-muted-foreground">{p.supplierName}</td>
                      <td className="py-2 text-right font-mono">{p.quantity}</td>
                      <td className="py-2 text-right font-mono text-muted-foreground">{p.minStockLevel}</td>
                      <td className="py-2 text-right font-mono text-red-600">{p.deficit}</td>
                      <td className="py-2 text-right">{formatCurrency(p.estimatedRestockCost)}</td>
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
