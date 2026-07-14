import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { currency, formatDate } from '../lib/format'
import { useToast } from '../context/ToastContext'
import Loader from '../components/Loader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const empty = { source: '', amount: '', received_date: new Date().toISOString().slice(0, 10), description: '' }

export default function Income() {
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
    const { data } = await supabase.from('income').select('*').order('received_date', { ascending: false })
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
      source: row.source,
      amount: row.amount,
      received_date: row.received_date,
      description: row.description || '',
    })
    setModalOpen(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.source || !form.amount) {
      toast('Source and amount are required.', 'error')
      return
    }
    setSaving(true)
    const payload = {
      source: form.source,
      amount: Number(form.amount),
      received_date: form.received_date,
      description: form.description,
    }
    try {
      if (editing) {
        const { error } = await supabase.from('income').update(payload).eq('id', editing.id)
        if (error) throw error
        toast('Income updated successfully.', 'success')
      } else {
        const { error } = await supabase.from('income').insert(payload)
        if (error) throw error
        toast('Income added successfully.', 'success')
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
      const { error } = await supabase.from('income').delete().eq('id', deleteId)
      if (error) throw error
      toast('Income deleted.', 'success')
      load()
    } catch (err) {
      toast(err.message || 'Delete failed.', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  const filtered = rows.filter((r) =>
    r.source?.toLowerCase().includes(search.toLowerCase()) ||
    r.description?.toLowerCase().includes(search.toLowerCase())
  )

  const total = filtered.reduce((s, r) => s + Number(r.amount), 0)

  if (loading) return <Loader text="Loading income..." />

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Income</h1>
          <p className="page-subtitle">Track all your income sources</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="fa-solid fa-plus"></i> Add Income
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem', padding: '1.25rem' }}>
        <div className="flex justify-between items-center">
          <div>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Total Income</div>
            <div style={{ fontFamily: 'var(--font-head)', fontWeight: 800, fontSize: '1.8rem', color: 'var(--accent-400)' }}>
              {currency(total)}
            </div>
          </div>
          <div className="stat-icon" style={{ width: 48, height: 48, background: 'rgba(16,185,129,0.15)', color: 'var(--accent-400)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>
            <i className="fa-solid fa-indian-rupee-sign"></i>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            placeholder="Search income by source or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card" style={{ padding: 0 }}>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <i className="fa-solid fa-wallet"></i>
            <h3>No income records</h3>
            <p>Start by adding your first income source.</p>
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="fa-solid fa-plus"></i> Add Income
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Source</th>
                  <th>Amount</th>
                  <th>Date Received</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.source}</td>
                    <td className="col-amount" style={{ color: 'var(--accent-400)' }}>{currency(r.amount)}</td>
                    <td>{formatDate(r.received_date)}</td>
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
        title={editing ? 'Edit Income' : 'Add Income'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Income'}
            </button>
          </>
        }
      >
        <form onSubmit={save}>
          <div className="form-group">
            <label className="form-label">Source</label>
            <input
              className="form-input"
              placeholder="e.g. Salary, Freelance, Investment"
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value })}
            />
          </div>
          <div className="form-row">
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
            <div className="form-group">
              <label className="form-label">Date Received</label>
              <input
                className="form-input"
                type="date"
                value={form.received_date}
                onChange={(e) => setForm({ ...form, received_date: e.target.value })}
              />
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
        title="Delete Income"
        message="Are you sure you want to delete this income record? This action cannot be undone."
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  )
}
