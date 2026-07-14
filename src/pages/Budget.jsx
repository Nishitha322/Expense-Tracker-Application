import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { currency, monthName } from '../lib/format'
import { useToast } from '../context/ToastContext'
import Loader from '../components/Loader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const currentMonth = new Date().toISOString().slice(0, 7)
const empty = {
  month: currentMonth,
  total_income: '',
  total_expense: '',
  savings: '',
  budget_status: 'Under Budget',
}

export default function Budget() {
  const { toast } = useToast()
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('budgets').select('*').order('month', { ascending: false })
    setRows(data || [])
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
      month: row.month,
      total_income: row.total_income,
      total_expense: row.total_expense,
      savings: row.savings,
      budget_status: row.budget_status,
    })
    setModalOpen(true)
  }

  const computeSavings = (income, expense) => Number(income) - Number(expense)

  const save = async (e) => {
    e.preventDefault()
    if (!form.month || !form.total_income || !form.total_expense) {
      toast('Month, income, and expense are required.', 'error')
      return
    }
    setSaving(true)
    const savings = computeSavings(form.total_income, form.total_expense)
    const status = savings >= 0 ? 'Under Budget' : 'Over Budget'
    const payload = {
      month: form.month,
      total_income: Number(form.total_income),
      total_expense: Number(form.total_expense),
      savings,
      budget_status: status,
    }
    try {
      if (editing) {
        const { error } = await supabase.from('budgets').update(payload).eq('id', editing.id)
        if (error) throw error
        toast('Budget updated successfully.', 'success')
      } else {
        const { error } = await supabase.from('budgets').insert(payload)
        if (error) throw error
        toast('Budget added successfully.', 'success')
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
      const { error } = await supabase.from('budgets').delete().eq('id', deleteId)
      if (error) throw error
      toast('Budget deleted.', 'success')
      load()
    } catch (err) {
      toast(err.message || 'Delete failed.', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  const filtered = rows.filter((r) =>
    r.month?.toLowerCase().includes(search.toLowerCase()) ||
    r.budget_status?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <Loader text="Loading budgets..." />

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Budget</h1>
          <p className="page-subtitle">Plan and track your monthly budgets</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="fa-solid fa-plus"></i> Add Budget
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            placeholder="Search by month or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <i className="fa-solid fa-bullseye"></i>
            <h3>No budgets yet</h3>
            <p>Create a monthly budget to start tracking your savings.</p>
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="fa-solid fa-plus"></i> Add Budget
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Income</th>
                  <th>Total Expense</th>
                  <th>Savings</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => {
                  const pct = r.total_income > 0 ? Math.min((r.total_expense / r.total_income) * 100, 100) : 0
                  const over = r.budget_status === 'Over Budget'
                  return (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{monthName(r.month)}</td>
                      <td className="col-amount" style={{ color: 'var(--accent-400)' }}>{currency(r.total_income)}</td>
                      <td className="col-amount" style={{ color: 'var(--error-500)' }}>{currency(r.total_expense)}</td>
                      <td className="col-amount" style={{ color: r.savings >= 0 ? 'var(--primary-400)' : 'var(--error-500)' }}>
                        {currency(r.savings)}
                      </td>
                      <td>
                        <span className={`badge ${over ? 'badge-error' : 'badge-success'}`}>
                          <i className={`fa-solid ${over ? 'fa-circle-xmark' : 'fa-circle-check'}`}></i>
                          {r.budget_status}
                        </span>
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
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Budget' : 'Add Budget'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Budget'}
            </button>
          </>
        }
      >
        <form onSubmit={save}>
          <div className="form-group">
            <label className="form-label">Month</label>
            <input
              className="form-input"
              type="month"
              value={form.month}
              onChange={(e) => setForm({ ...form, month: e.target.value })}
            />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Total Income (₹)</label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.total_income}
                onChange={(e) => setForm({ ...form, total_income: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Total Expense (₹)</label>
              <input
                className="form-input"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.total_expense}
                onChange={(e) => setForm({ ...form, total_expense: e.target.value })}
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Savings (₹)</label>
            <input
              className="form-input"
              type="number"
              step="0.01"
              placeholder="Auto-calculated if left empty"
              value={form.savings}
              onChange={(e) => setForm({ ...form, savings: e.target.value })}
            />
            <div className="form-hint">
              If left empty, savings = income − expense. Budget status auto-sets based on savings.
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Budget"
        message="Are you sure you want to delete this budget? This action cannot be undone."
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  )
}
