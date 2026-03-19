import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Plus, Users, X } from 'lucide-react'
import { listCustomers, createCustomer } from '../lib/api'
import TierBadge from '../components/TierBadge'
import toast from 'react-hot-toast'

export default function Customers() {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    customerId: '',
    name: '',
    tier: 'pro',
  })

  const { data } = useQuery({
    queryKey: ['customers'],
    queryFn: listCustomers,
  })

  const mutation = useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] })
      setShowForm(false)
      setFormData({ customerId: '', name: '', tier: 'pro' })
      toast.success('Customer created')
    },
    onError: (err: Error) => toast.error(err.message),
  })

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Customers
          </h1>
          <p className="text-sm text-text-secondary mt-1">
            Manage customer accounts and tiers
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* New Customer Form */}
      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-xl border border-accent-indigo/30 bg-bg-card p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-primary">
              New Customer
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="p-1 rounded hover:bg-bg-tertiary text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-text-muted mb-1.5">
                Customer ID
              </label>
              <input
                value={formData.customerId}
                onChange={(e) =>
                  setFormData({ ...formData, customerId: e.target.value })
                }
                placeholder="customer-1"
                className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary font-mono outline-none focus:border-accent-indigo"
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1.5">
                Name
              </label>
              <input
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="Acme Corp"
                className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary outline-none focus:border-accent-indigo"
              />
            </div>
            <div>
              <label className="block text-xs text-text-muted mb-1.5">
                Tier
              </label>
              <select
                value={formData.tier}
                onChange={(e) =>
                  setFormData({ ...formData, tier: e.target.value })
                }
                className="w-full px-3 py-2 rounded-lg bg-bg-tertiary border border-border text-sm text-text-primary outline-none focus:border-accent-indigo"
              >
                <option value="pro">PRO</option>
                <option value="vip">VIP</option>
              </select>
            </div>
          </div>
          <button
            onClick={() => mutation.mutate(formData)}
            disabled={
              !formData.customerId || !formData.name || mutation.isPending
            }
            className="mt-4 px-4 py-2 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 disabled:opacity-50 transition-colors"
          >
            Create Customer
          </button>
        </motion.div>
      )}

      {/* Customer Grid */}
      <div className="grid grid-cols-3 gap-4">
        {data?.customers?.map((c, i) => (
          <motion.div
            key={c.customerId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-border bg-bg-card p-5 hover:border-border-hover transition-colors"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-lg bg-accent-indigo/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-accent-indigo" />
              </div>
              <TierBadge tier={c.tier} />
            </div>
            <h3 className="text-sm font-semibold text-text-primary mb-1">
              {c.name}
            </h3>
            <p className="text-xs font-mono text-text-muted">{c.customerId}</p>
            <div className="mt-3 pt-3 border-t border-border">
              <p className="text-[10px] text-text-muted">
                Concurrent:{' '}
                <span className="text-text-secondary">
                  {c.tier === 'vip' ? 8 : 3} pipelines
                </span>
              </p>
              <p className="text-[10px] text-text-muted">
                Agents:{' '}
                <span className="text-text-secondary">
                  {c.tier === 'vip' ? 'All 9' : '3 (architect, coding, code-review)'}
                </span>
              </p>
            </div>
          </motion.div>
        ))}

        {(!data?.customers || data.customers.length === 0) && (
          <div className="col-span-3 py-16 text-center text-text-muted text-sm">
            No customers yet. Create one to get started.
          </div>
        )}
      </div>
    </div>
  )
}
