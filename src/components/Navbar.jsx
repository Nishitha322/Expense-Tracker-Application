import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { session, profile, signOut } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
    : 'U'

  const authedLinks = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/income', label: 'Income' },
    { to: '/expenses', label: 'Expenses' },
    { to: '/categories', label: 'Categories' },
    { to: '/budget', label: 'Budget' },
  ]

  const guestLinks = [
    { to: '/', label: 'Home' },
    { to: '/#features', label: 'Features' },
    { to: '/#about', label: 'About' },
    { to: '/#contact', label: 'Contact' },
  ]

  const links = session ? authedLinks : guestLinks

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="container nav-inner">
        <Link to="/" className="nav-logo">
          <span className="logo-mark"><i className="fa-solid fa-chart-line"></i></span>
          FinTrack
        </Link>

        <div className={`nav-links ${open ? 'open' : ''}`}>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="nav-actions">
          {session ? (
            <>
              <div className="user-chip">
                <span className="user-name">{profile?.full_name?.split(' ')[0] || 'User'}</span>
                <span className="user-avatar">{initials}</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                <i className="fa-solid fa-right-from-bracket"></i> Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
          <button className="nav-toggle" onClick={() => setOpen((o) => !o)}>
            <i className={`fa-solid ${open ? 'fa-xmark' : 'fa-bars'}`}></i>
          </button>
        </div>
      </div>
    </nav>
  )
}
