export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="nav-logo" style={{ marginBottom: '1rem' }}>
              <span className="logo-mark"><i className="fa-solid fa-chart-line"></i></span>
              FinTrack
            </div>
            <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', maxWidth: 320 }}>
              The premium expense tracker for people who care about their money.
              Track income, expenses, budgets, and savings — all in one place.
            </p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="/dashboard">Dashboard</a></li>
              <li><a href="/income">Income</a></li>
              <li><a href="/expenses">Expenses</a></li>
              <li><a href="/budget">Budgets</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="/#about">About</a></li>
              <li><a href="/#contact">Contact</a></li>
              <li><a href="/#features">Features</a></li>
            </ul>
          </div>
          <div>
            <h4>Connect</h4>
            <ul>
              <li><a href="#"><i className="fa-brands fa-twitter"></i> Twitter</a></li>
              <li><a href="#"><i className="fa-brands fa-github"></i> GitHub</a></li>
              <li><a href="#"><i className="fa-brands fa-linkedin"></i> LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <span>&copy; 2026 FinTrack. All rights reserved.</span>
          <span>Built with React, Vite &amp; Supabase</span>
        </div>
      </div>
    </footer>
  )
}
