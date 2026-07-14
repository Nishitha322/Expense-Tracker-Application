import { useEffect, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { currency, formatDate, monthName } from '../lib/format'
import Loader from '../components/Loader'
import AnimatedCounter from '../components/AnimatedCounter'
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend,
} from 'recharts'

const PIE_COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316']

export default function Dashboard() {
  const { profile } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpense: 0,
    savings: 0,
    budgetStatus: 'Under Budget',
  })
  const [categoryData, setCategoryData] = useState([])
  const [monthlyData, setMonthlyData] = useState([])
  const [recentTx, setRecentTx] = useState([])
  const [budgets, setBudgets] = useState([])

  const load = useCallback(async () => {
    setLoading(true)

    const [incomeRes, expenseRes, budgetRes] = await Promise.all([
      supabase.from('income').select('*').order('received_date', { ascending: false }),
      supabase.from('expenses').select('*').order('expense_date', { ascending: false }),
      supabase.from('budgets').select('*').order('created_at', { ascending: false }),
    ])

    const incomes = incomeRes.data || []
    const expenses = expenseRes.data || []
    const budgets = budgetRes.data || []

    const totalIncome = incomes.reduce((s, i) => s + Number(i.amount), 0)
    const totalExpense = expenses.reduce((s, e) => s + Number(e.amount), 0)
    const savings = totalIncome - totalExpense

    setStats({
      totalIncome,
      totalExpense,
      savings,
      budgetStatus: savings >= 0 ? 'Under Budget' : 'Over Budget',
    })

    // Category breakdown
    const catMap = {}
    expenses.forEach((e) => {
      catMap[e.category] = (catMap[e.category] || 0) + Number(e.amount)
    })
    setCategoryData(Object.entries(catMap).map(([name, value]) => ({ name, value })))

    // Monthly data (last 6 months)
    const months = {}
    const now = new Date()
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const key = d.toLocaleDateString('en-IN', { month: 'short' })
      months[key] = { month: key, income: 0, expense: 0 }
    }
    incomes.forEach((i) => {
      const d = new Date(i.received_date)
      const key = d.toLocaleDateString('en-IN', { month: 'short' })
      if (months[key]) months[key].income += Number(i.amount)
    })
    expenses.forEach((e) => {
      const d = new Date(e.expense_date)
      const key = d.toLocaleDateString('en-IN', { month: 'short' })
      if (months[key]) months[key].expense += Number(e.amount)
    })
    setMonthlyData(Object.values(months))

    // Recent transactions (mix of income + expense, latest 6)
    const txIncomes = incomes.slice(0, 3).map((i) => ({
      type: 'income',
      title: i.source,
      date: i.received_date,
      amount: Number(i.amount),
    }))
    const txExpenses = expenses.slice(0, 3).map((e) => ({
      type: 'expense',
      title: e.category,
      date: e.expense_date,
      amount: Number(e.amount),
    }))
    const combined = [...txIncomes, ...txExpenses].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 6)
    setRecentTx(combined)

    setBudgets(budgets)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  if (loading) return <Loader text="Loading your dashboard..." />

  const firstName = profile?.full_name?.split(' ')[0] || 'there'

  return (
    <div className="container page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {firstName}</h1>
          <p className="page-subtitle">Here's your financial overview</p>
        </div>
        <Link to="/expenses" className="btn btn-primary btn-sm">
          <i className="fa-solid fa-plus"></i> Add Expense
        </Link>
      </div>

      {/* Stat cards */}
      <div className="stats-grid">
        <div className="card stat-card income fade-in">
          <div className="stat-icon"><i className="fa-solid fa-arrow-down-to-line"></i></div>
          <div className="stat-label">Total Income</div>
          <div className="stat-value"><AnimatedCounter value={stats.totalIncome} prefix="₹" /></div>
          <div className="stat-trend up"><i className="fa-solid fa-arrow-up"></i> All sources</div>
        </div>
        <div className="card stat-card expense fade-in" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon"><i className="fa-solid fa-arrow-up-from-bracket"></i></div>
          <div className="stat-label">Total Expenses</div>
          <div className="stat-value"><AnimatedCounter value={stats.totalExpense} prefix="₹" /></div>
          <div className="stat-trend down"><i className="fa-solid fa-arrow-down"></i> All categories</div>
        </div>
        <div className="card stat-card savings fade-in" style={{ animationDelay: '0.2s' }}>
          <div className="stat-icon"><i className="fa-solid fa-piggy-bank"></i></div>
          <div className="stat-label">Total Savings</div>
          <div className="stat-value"><AnimatedCounter value={stats.savings} prefix="₹" /></div>
          <div className="stat-trend up"><i className="fa-solid fa-chart-line"></i> {stats.savings >= 0 ? 'Healthy' : 'Watch out'}</div>
        </div>
        <div className="card stat-card budget fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="stat-icon"><i className="fa-solid fa-bullseye"></i></div>
          <div className="stat-label">Budget Status</div>
          <div className="stat-value" style={{ fontSize: '1.2rem' }}>{stats.budgetStatus}</div>
          <div className="stat-trend"><span className={`badge ${stats.savings >= 0 ? 'badge-success' : 'badge-error'}`}>
            <i className={`fa-solid ${stats.savings >= 0 ? 'fa-circle-check' : 'fa-circle-exclamation'}`}></i>
            {stats.savings >= 0 ? 'On track' : 'Over budget'}
          </span></div>
        </div>
      </div>

      {/* Charts */}
      <div className="dash-grid">
        <div className="card chart-card fade-in">
          <h3>Income vs Expenses</h3>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                  labelStyle={{ color: '#e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card chart-card fade-in" style={{ animationDelay: '0.1s' }}>
          <h3>Expense by Category</h3>
          {categoryData.length === 0 ? (
            <div className="empty-state">
              <i className="fa-solid fa-chart-pie"></i>
              <p>No expense data yet</p>
            </div>
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={90} paddingAngle={3}>
                    {categoryData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }}
                    labelStyle={{ color: '#e2e8f0' }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions + Budget status */}
      <div className="dash-grid">
        <div className="card fade-in">
          <div className="flex justify-between items-center" style={{ marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.1rem' }}>Recent Transactions</h3>
            <Link to="/expenses" className="btn btn-ghost btn-sm">View All</Link>
          </div>
          {recentTx.length === 0 ? (
            <div className="empty-state" style={{ padding: '3rem 1rem' }}>
              <i className="fa-solid fa-inbox"></i>
              <p>No transactions yet</p>
            </div>
          ) : (
            <div className="tx-list">
              {recentTx.map((tx, i) => (
                <div key={i} className="tx-item">
                  <div className={`tx-icon ${tx.type}`}>
                    <i className={`fa-solid ${tx.type === 'income' ? 'fa-arrow-down' : 'fa-arrow-up'}`}></i>
                  </div>
                  <div className="tx-info">
                    <div className="tx-title">{tx.title}</div>
                    <div className="tx-date">{formatDate(tx.date)}</div>
                  </div>
                  <div className={`tx-amount ${tx.type}`}>
                    {tx.type === 'income' ? '+' : '-'}{currency(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card fade-in" style={{ animationDelay: '0.1s' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.25rem' }}>Budget Status</h3>
          {budgets.length === 0 ? (
            <div className="empty-state" style={{ padding: '3rem 1rem' }}>
              <i className="fa-solid fa-bullseye"></i>
              <p>No budgets set yet</p>
              <Link to="/budget" className="btn btn-primary btn-sm">Create Budget</Link>
            </div>
          ) : (
            <div className="tx-list">
              {budgets.slice(0, 5).map((b) => {
                const pct = b.total_income > 0 ? Math.min((b.total_expense / b.total_income) * 100, 100) : 0
                const over = b.budget_status === 'Over Budget'
                return (
                  <div key={b.id} style={{ padding: '1rem', borderRadius: 12, background: 'var(--bg-card)', border: '1px solid var(--glass-border)' }}>
                    <div className="flex justify-between items-center" style={{ marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{monthName(b.month)}</span>
                      <span className={`badge ${over ? 'badge-error' : 'badge-success'}`}>
                        {b.budget_status}
                      </span>
                    </div>
                    <div className="progress" style={{ marginBottom: '0.5rem' }}>
                      <div className={`progress-bar ${over ? 'over' : ''}`} style={{ width: `${pct}%` }}></div>
                    </div>
                    <div className="flex justify-between" style={{ fontSize: '0.78rem', color: 'var(--text-dim)' }}>
                      <span>Spent {currency(b.total_expense)}</span>
                      <span>Saved {currency(b.savings)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
