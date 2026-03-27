import { useEffect, useState, useCallback } from 'react'
import { Plus, Search, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { productsApi } from '@/api/products'
import { categoriesApi } from '@/api/categories'
import { suppliersApi } from '@/api/suppliers'
import { formatCurrency, formatDate } from '@/lib/utils'
import type { Product, Category, Supplier } from '@/types'

const statusVariant = (s?: string) =>
  s === 'IN_STOCK' ? 'success' : s === 'LOW_STOCK' ? 'warning' : 'destructive'

const statusLabel = (s?: string) =>
  s === 'IN_STOCK' ? 'In Stock' : s === 'LOW_STOCK' ? 'Low Stock' : 'Out of Stock'

const emptyForm = {
  name: '', sku: '', categoryId: '', supplierId: '', price: '', costPrice: '',
  quantity: '', minStockLevel: '', description: '', imageUrl: '',
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(() => {
    setLoading(true)
    productsApi.getAll({
      query: query || undefined,
      categoryId: categoryFilter !== 'all' ? categoryFilter : undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined,
      page,
      limit: 10,
    }).then(r => {
      setProducts(r.data)
      setTotal(r.total)
      setTotalPages(r.totalPages)
    }).finally(() => setLoading(false))
  }, [query, categoryFilter, statusFilter, page])

  useEffect(() => { load() }, [load])
  useEffect(() => { categoriesApi.getAll().then(setCategories) }, [])
  useEffect(() => { suppliersApi.getAll().then(setSuppliers) }, [])

  function openAdd() { setEditing(null); setForm(emptyForm); setModalOpen(true) }

  function openEdit(p: Product) {
    setEditing(p)
    setForm({
      name: p.name, sku: p.sku, categoryId: p.categoryId, supplierId: p.supplierId,
      price: String(p.price), costPrice: String(p.costPrice),
      quantity: String(p.quantity), minStockLevel: String(p.minStockLevel),
      description: p.description, imageUrl: p.imageUrl,
    })
    setModalOpen(true)
  }

  async function handleSave() {
    setSaving(true)
    const payload = {
      ...form,
      price: Number(form.price), costPrice: Number(form.costPrice),
      quantity: Number(form.quantity), minStockLevel: Number(form.minStockLevel),
    }
    try {
      if (editing) await productsApi.update(editing.id, payload)
      else await productsApi.create(payload)
      setModalOpen(false); setPage(1); load()
    } finally { setSaving(false) }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    await productsApi.remove(deleteTarget.id)
    setDeleteTarget(null); load()
  }

  const f = (k: string, v: string) => setForm(prev => ({ ...prev, [k]: v }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl sm:text-2xl font-bold">Products</h1>
        <Button onClick={openAdd} size="sm" className="shrink-0">
          <Plus className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Add Product</span>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-3 sm:p-4 flex flex-col sm:flex-row gap-2 sm:gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search name, SKU..." className="pl-8" value={query}
              onChange={e => { setQuery(e.target.value); setPage(1) }} />
          </div>
          <div className="flex gap-2">
            <Select value={categoryFilter} onValueChange={v => { setCategoryFilter(v); setPage(1) }}>
              <SelectTrigger className="flex-1 sm:w-40"><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1) }}>
              <SelectTrigger className="flex-1 sm:w-36"><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="IN_STOCK">In Stock</SelectItem>
                <SelectItem value="LOW_STOCK">Low Stock</SelectItem>
                <SelectItem value="OUT_OF_STOCK">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center h-32 text-muted-foreground">Loading...</div>
      ) : (
        <>
          {/* Mobile: card list */}
          <div className="space-y-2 md:hidden">
            {products.length === 0 && (
              <p className="text-center text-muted-foreground py-8">No products found</p>
            )}
            {products.map(p => (
              <Card key={p.id} className={
                p.status === 'OUT_OF_STOCK' ? 'border-red-200 bg-red-50' :
                p.status === 'LOW_STOCK' ? 'border-amber-200 bg-amber-50' : ''
              }>
                <CardContent className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm truncate">{p.name}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">{p.sku}</p>
                      <p className="text-xs text-muted-foreground mt-1">{p.category?.name} · {p.supplier?.name}</p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(p)}>
                        <Pencil className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteTarget(p)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t">
                    <span className="text-sm font-semibold">{formatCurrency(p.price)}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">Qty: <span className="font-mono font-medium text-foreground">{p.quantity}</span></span>
                      <Badge variant={statusVariant(p.status)} className="text-xs">{statusLabel(p.status)}</Badge>
                    </div>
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
                      <th className="px-4 py-3 font-medium">SKU</th>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Supplier</th>
                      <th className="px-4 py-3 font-medium text-right">Price</th>
                      <th className="px-4 py-3 font-medium text-right">Qty</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Updated</th>
                      <th className="px-4 py-3"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 && (
                      <tr><td colSpan={9} className="text-center py-8 text-muted-foreground">No products found</td></tr>
                    )}
                    {products.map(p => (
                      <tr key={p.id} className={`border-b last:border-0 hover:bg-muted/30 ${p.status === 'OUT_OF_STOCK' ? 'bg-red-50' : p.status === 'LOW_STOCK' ? 'bg-amber-50' : ''}`}>
                        <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{p.sku}</td>
                        <td className="px-4 py-3 font-medium">{p.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{p.category?.name || '—'}</td>
                        <td className="px-4 py-3 text-muted-foreground">{p.supplier?.name || '—'}</td>
                        <td className="px-4 py-3 text-right">{formatCurrency(p.price)}</td>
                        <td className="px-4 py-3 text-right font-mono">{p.quantity}</td>
                        <td className="px-4 py-3"><Badge variant={statusVariant(p.status)}>{statusLabel(p.status)}</Badge></td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(p.updatedAt)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => openEdit(p)}><Pencil className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => setDeleteTarget(p)}><Trash2 className="h-3.5 w-3.5" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>{total} products</span>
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

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto mx-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Product' : 'Add Product'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Name *</Label>
              <Input value={form.name} onChange={e => f('name', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>SKU *</Label>
              <Input value={form.sku} onChange={e => f('sku', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Category *</Label>
              <Select value={form.categoryId} onValueChange={v => f('categoryId', v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Supplier *</Label>
              <Select value={form.supplierId} onValueChange={v => f('supplierId', v)}>
                <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                <SelectContent>
                  {suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Price ($) *</Label>
              <Input type="number" step="0.01" value={form.price} onChange={e => f('price', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Cost Price ($) *</Label>
              <Input type="number" step="0.01" value={form.costPrice} onChange={e => f('costPrice', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Quantity *</Label>
              <Input type="number" value={form.quantity} onChange={e => f('quantity', e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Min Stock Level *</Label>
              <Input type="number" value={form.minStockLevel} onChange={e => f('minStockLevel', e.target.value)} />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={e => f('description', e.target.value)} rows={2} />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label>Image URL</Label>
              <Input value={form.imageUrl} onChange={e => f('imageUrl', e.target.value)} />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <DialogContent className="max-w-sm mx-auto">
          <DialogHeader><DialogTitle>Delete Product</DialogTitle></DialogHeader>
          <p className="text-sm text-muted-foreground">Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.</p>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete}>Delete</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
