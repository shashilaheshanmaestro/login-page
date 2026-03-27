import { useEffect, useState, useCallback } from 'react'
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { transactionsApi } from '@/api/transactions'
import { productsApi } from '@/api/products'
import { suppliersApi } from '@/api/suppliers'
import { formatDate } from '@/lib/utils'
import type { Transaction, Product, Supplier } from '@/types'

const typeBadgeVariant = (t: string) => {
  const m: Record<string, 'success' | 'destructive' | 'warning' | 'secondary'> = {
    STOCK_IN: 'success', STOCK_OUT: 'destructive', ADJUSTMENT: 'warning', RETURN: 'secondary',
  }
  return m[t] || 'default'
}

const typeLabel = (t: string) => t.replace('_', ' ')

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [typeFilter, setTypeFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ productId: '', type: 'STOCK_IN', quantity: '', supplierId: '', note: '' })

  const load = useCallback(() => {
    setLoading(true)
    transactionsApi.getAll({
      type: typeFilter !== 'all' ? typeFilter : undefined,
      page, limit: 15,
    }).then(r => {
      setTransactions(r.data)
      setTotal(r.total)
      setTotalPages(r.totalPages)
    }).finally(() => setLoading(false))
  }, [typeFilter, page])

  useEffect(() => { load() }, [load])
  useEffect(() => {
    productsApi.getAll({ limit: 200 }).then(r => setProducts(r.data))
    suppliersApi.getAll().then(setSuppliers)
  }, [])

  async function handleSave() {
    setSaving(true)
    try {
      await transactionsApi.create({
        productId: form.productId,
        type: form.type,
        quantity: Number(form.quantity),
        note: form.note || undefined,
        supplierId: form.supplierId || undefined,
      })
      setModalOpen(false)
      setForm({ productId: '', type: 'STOCK_IN', quantity: '', supplierId: '', note: '' })
      setPage(1); load()
    } finally { setSaving(false) }
  }

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold">Transactions</h1>
        <Button onClick={() => setModalOpen(true)} size="sm" className="shrink-0">
          <Plus className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">New Transaction</span>
        </Button>
      </div>

      {/* Filter */}
      <Card>
        <CardContent className="p-3 sm:p-4">
          <Select value={typeFilter} onValueChange={v => { setTypeFilter(v); setPage(1) }}>
            <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Filter by type" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="STOCK_IN">Stock In</SelectItem>
              <SelectItem value="STOCK_OUT">Stock Out</SelectItem>
              <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
              <SelectItem value="RETURN">Return</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-32 text-muted-foreground">Loading...</div>
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="space-y-2 md:hidden">
            {transactions.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No transactions found</p>
            )}
            {transactions.map(t => (
              <Card key={t.id}>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm truncate">{t.product?.name || t.productId}</p>
                      <p className="text-xs font-mono text-muted-foreground">{t.product?.sku}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-sm font-mono font-bold">×{t.quantity}</span>
                      <Badge variant={typeBadgeVariant(t.type) as any}>{typeLabel(t.type)}</Badge>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t text-xs text-muted-foreground">
                    <span>{formatDate(t.createdAt)}</span>
                    <span>{t.supplier?.name || (t.note ? `"${t.note}"` : '—')}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Desktop: table */}
          <Card className="hidden md:block">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-muted-foreground text-left">
                      <th className="px-4 py-3 font-medium">Date</th>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Type</th>
                      <th className="px-4 py-3 font-medium text-right">Qty</th>
                      <th className="px-4 py-3 font-medium">Supplier</th>
                      <th className="px-4 py-3 font-medium">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.length === 0 && (
                      <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No transactions found</td></tr>
                    )}
                    {transactions.map(t => (
                      <tr key={t.id} className="border-b last:border-0 hover:bg-muted/30">
                        <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(t.createdAt)}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{t.product?.name || t.productId}</div>
                          <div className="text-xs text-muted-foreground font-mono">{t.product?.sku}</div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={typeBadgeVariant(t.type) as any}>{typeLabel(t.type)}</Badge>
                        </td>
                        <td className="px-4 py-3 text-right font-mono font-medium">{t.quantity}</td>
                        <td className="px-4 py-3 text-muted-foreground">{t.supplier?.name || '—'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{t.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{total} transactions</span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs">{page}/{totalPages}</span>
          <Button variant="outline" size="icon" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* New Transaction Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md mx-auto max-h-[90dvh] overflow-y-auto">
          <DialogHeader><DialogTitle>New Transaction</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Product *</Label>
              <Select value={form.productId} onValueChange={v => f('productId', v)}>
                <SelectTrigger><SelectValue placeholder="Select product..." /></SelectTrigger>
                <SelectContent>
                  {products.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} <span className="text-muted-foreground">(qty: {p.quantity})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Transaction Type *</Label>
              <Select value={form.type} onValueChange={v => f('type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="STOCK_IN">Stock In</SelectItem>
                  <SelectItem value="STOCK_OUT">Stock Out</SelectItem>
                  <SelectItem value="ADJUSTMENT">Adjustment</SelectItem>
                  <SelectItem value="RETURN">Return</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" min="1" value={form.quantity} onChange={e => f('quantity', e.target.value)} />
            </div>
            {(form.type === 'STOCK_IN' || form.type === 'RETURN') && (
              <div className="space-y-1.5">
                <Label>Supplier</Label>
                <Select value={form.supplierId} onValueChange={v => f('supplierId', v)}>
                  <SelectTrigger><SelectValue placeholder="Select supplier (optional)" /></SelectTrigger>
                  <SelectContent>
                    {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="space-y-1.5">
              <Label>Note</Label>
              <Textarea value={form.note} onChange={e => f('note', e.target.value)} rows={2} placeholder="Optional note..." />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving || !form.productId || !form.quantity}>
              {saving ? 'Saving...' : 'Submit'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
