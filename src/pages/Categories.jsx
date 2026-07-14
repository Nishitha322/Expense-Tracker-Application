import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { currency } from '../lib/format'
import { useToast } from '../context/ToastContext'
import Loader from '../components/Loader'
import Modal from '../components/Modal'
import ConfirmDialog from '../components/ConfirmDialog'

const empty = { category_name: '', monthly_limit: '', description: '' }

export default function Categories() {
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
    const { data } = await supabase.from('categories').select('*').order('category_name')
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
      category_name: row.category_name,
      monthly_limit: row.monthly_limit,
      description: row.description || '',
    })
    setModalOpen(true)
  }

  const save = async (e) => {
    e.preventDefault()
    if (!form.category_name) {
      toast('Category name is required.', 'error')
      return
    }
    setSaving(true)
    const payload = {
      category_name: form.category_name,
      monthly_limit: Number(form.monthly_limit) || 0,
      description: form.description,
    }
    try {
      if (editing) {
        const { error } = await supabase.from('categories').update(payload).eq('id', editing.id)
        if (error) throw error
        toast('Category updated successfully.', 'success')
      } else {
        const { error } = await supabase.from('categories').insert(payload)
        if (error) throw error
        toast('Category added successfully.', 'success')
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
      const { error } = await supabase.from('categories').delete().eq('id', deleteId)
      if (error) throw error
      toast('Category deleted.', 'success')
      load()
    } catch (err) {
      toast(err.message || 'Delete failed.', 'error')
    } finally {
      setDeleteId(null)
    }
  }

  const filtered = rows.filter((r) =>
    r.category_name?.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <Loader text="Loading categories..." />

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Categories</h1>
          <p className="page-subtitle">Organize expenses with custom categories</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>
          <i className="fa-solid fa-plus"></i> Add Category
        </button>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <i className="fa-solid fa-magnifying-glass"></i>
          <input
            placeholder="Search categories..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <i className="fa-solid fa-tags"></i>
            <h3>No categories yet</h3>
            <p>Create categories to organize your expenses.</p>
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="fa-solid fa-plus"></i> Add Category
            </button>
          </div>
        </div>
      ) : (
        <div className="features-grid">
          {filtered.map((r, i) => (
            <div key={r.id} className="card fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex justify-between items-center" style={{ marginBottom: '0.75rem' }}>
                <div className="feature-icon" style={{ margin: 0, width: 40, height: 40, fontSize: '0.95rem' }}>
                  <i className="fa-solid fa-tag"></i>
                </div>
                <div className="col-actions">
                  <button className="btn btn-ghost btn-icon btn-sm" onClick={() => openEdit(r)} title="Edit">
                    <i className="fa-solid fa-pen"></i>
                  </button>
                  <button className="btn btn-danger btn-icon btn-sm" onClick={() => setDeleteId(r.id)} title="Delete">
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '0.25rem' }}>{r.category_name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem', minHeight: '2.5em' }}>
                {r.description || 'No description'}
              </p>
              <div className="flex justify-between items-center" style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--glass-border)' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Monthly Limit</span>
                <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, color: 'var(--primary-400)' }}>
                  {currency(r.monthly_limit)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={save} disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update' : 'Add Category'}
            </button>
          </>
        }
      >
        <form onSubmit={save}>
          <div className="form-group">
            <label className="form-label">Category Name</label>
            <input
              className="form-input"
              placeholder="e.g. Food, Transport, Entertainment"
              value={form.category_name}
              onChange={(e) => setForm({ ...form, category_name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Monthly Limit (₹)</label>
            <input
              className="form-input"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.monthly_limit}
              onChange={(e) => setForm({ ...form, monthly_limit: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              placeholder="Optional notes about this category..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!deleteId}
        title="Delete Category"
        message="Are you sure you want to delete this category? This action cannot be undone."
        onConfirm={confirmDelete}
        onClose={() => setDeleteId(null)}
      />
    </div>
  )
}
