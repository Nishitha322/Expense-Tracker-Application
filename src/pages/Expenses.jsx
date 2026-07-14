import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { currency, formatDate } from '../lib/format'
import { useToast } from '../context/ToastContext'
import Loader from '../components/Loader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const PAYMENT_METHODS = ['Cash', 'UPI', 'Debit Card', 'Credit Card', 'Net Banking']
const empty = {
  category: '',
  amount: '',
  expense_date: new Date().toISOString().slice(0, 10),
  payment_method: 'Cash',
  description: '',
}

export default function Expenses() {
  const { toast } = useToast()
  const [rows, setRows] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [methodFilter, setMethodFilter] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const [expRes, catRes] = await Promise.all([
      supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
      supabase.from('categories').select('category_name').order('category_name'),
    ])
    setRows(expRes.data || [])
    setCategories((catRes.data || []).map((c) => c.category_name))
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openAdd = () => {
    setEditing(null)
    setForm(empty)
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setForm({
      category: row.category,
      amount: row.amount,
      expense_date: row.expense_date,
      payment_method: row.payment_method,
      description: row.description || '',
    })
    setModalOpen(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.category || !form.amount) {
      toast('Category and amount are required.', 'error')
      return
    }
    setSaving(true)
    const payload = {
      category: form.category,
      amount: Number(form.amount),
      expense_date: form.expense_date,
      payment_method: form.payment_method,
      description: form.description,
    }
    try {
      if (editing) {
        const { error } = await supabase.from('expenses').update(payload).eq('id', editing.id)
        if (error) throw error
        toast('Expense updated successfully.', 'success')
      } else {
        const { error } = await supabase.from('expenses').insert(payload)
        if (error) throw error
        toast('Expense added successfully.', 'success')
      }
      setModalOpen(false)
      load()
    } catch (err) {
      toast(err.message || 'Save failed.', 'error')
    } finally {
      setSaving(false)
    }
  }

  const confirmDelete = async () => {
    try {
      const { error } = await supabase.from('expenses').delete().eq('id', deleteId)
      if (error) throw error
      toast('Expense deleted.', 'success')
      load()
    } catch (err) {
      toast(err.message || 'Delete failed.', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  const filtered = rows.filter((r) => {
    const matchSearch =
      r.category?.toLowerCase().includes(search.toLowerCase()) ||
      r.description?.toLowerCase().includes(search.toLowerCase())
    const matchMethod = !methodFilter || r.payment_method === methodFilter
    return matchSearch && matchMethod
  })

  const total = filtered.reduce((s, r) => s + Number(r.amount), 0)

  if (loading) return <Loader text="Loading expenses..." />

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">Track and categorize your spending</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="fa-solid fa-plus"></i> Add Expense
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div className="flex justify-between items-center">
          <div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Expenses</div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.8rem', color: 'var(--error-500)' }}>
              {currency(total)}
            </div>
          </div>
          <div style={{ width: 48, height: 48, background: 'rgba(239,68,68,0.15)', color: 'var(--error-500)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
            <i className="fa-solid fa-receipt"></i>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="form-select"
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
        >
          <option value="">All Methods</option>
          {PAYMENT_METHODS.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <i className="fa-solid fa-receipt"></i>
            <h3>No expense records</h3>
            <p>Start by adding your first expense.</p>
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="fa-solid fa-plus"></i> Add Expense
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Date</th>
                  <th>Payment Method</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.category}</td>
                    <td className="col-amount" style={{ color: 'var(--error-500)' }}>{currency(r.amount)}</td>
                    <td>{formatDate(r.expense_date)}</td>
                    <td>
                      <span className="badge badge-neutral">{r.payment_method}</span>
                    </td>
                    <td style={{ color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.description || '—'}
                    </td>
                    <td>
                      <div className="col-actions">
                        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(r)} title="Edit">
                          <i className="fa-solid fa-pen"></i>
                        </button>
                        <button className="btn btn-danger btn-icon btn-sm" onClick={() => setDeleteId(r.id)} title="Delete">
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Expense' : 'Add Expense'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Expense'}
            </button>
          </>
        }
      >
        <form onSubmit={save}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <input
                className="form-input"
                list="cat-list"
                placeholder="e.g. Food, Transport, Rent"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
              <datalist id="cat-list">
                {categories.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
            <div className="form-group">
              <label className="form-label">Amount (₹)</label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Date</label>
              <input
                className="form-input"
                type="date"
                value={form.expense_date}
                onChange={(e) => setForm({ ...form, expense_date: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Payment Method</label>
              <select
                className="form-select"
                value={form.payment_method}
                onChange={(e) => setForm({ ...form, payment_method: e.target.value })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              placeholder="Optional notes..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Expense"
        message="Are you sure you want to delete this expense record? This action cannot be undone."
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  )
}
