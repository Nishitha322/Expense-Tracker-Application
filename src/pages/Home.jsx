import { Link } from 'react-router-dom'
import AnimatedCounter from '../components/AnimatedCounter'

const features = [
  { icon: 'fa-wallet', title: 'Income Tracking', desc: 'Log every income source — salary, freelance, investments — with full history and search.' },
  { icon: 'fa-receipt', title: 'Expense Management', desc: 'Categorize expenses, track payment methods, and see where every rupee goes.' },
  { icon: 'fa-tags', title: 'Smart Categories', desc: 'Create custom categories with monthly limits to keep spending in check.' },
  { icon: 'fa-piggy-bank', title: 'Budget Planning', desc: 'Set monthly budgets, compare income vs expenses, and track your savings.' },
  { icon: 'fa-chart-pie', title: 'Visual Insights', desc: 'Beautiful charts and dashboards that make your finances crystal clear.' },
  { icon: 'fa-shield-halved', title: 'Bank-grade Security', desc: 'Your data is protected with row-level security on every single table.' },
]

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="hero">
        <div className="hero-blob one"></div>
        <div className="hero-blob two"></div>
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="hero-grid">
            <div className="fade-in">
              <span className="hero-badge">
                <i className="fa-solid fa-bolt"></i> Premium Finance Platform
              </span>
              <h1>
                Take control of <span className="grad">your money</span> with clarity
              </h1>
              <p>
                FinTrack is a premium expense tracker that helps you monitor income,
                manage expenses, set budgets, and grow your savings — all from one
                beautiful dashboard.
              </p>
              <div className="hero-cta">
                <Link to="/register" className="btn btn-primary">
                  Start Free Today <i className="fa-solid fa-arrow-right"></i>
                </Link>
                <Link to="/login" className="btn btn-ghost">
                  <i className="fa-solid fa-circle-play"></i> View Demo
                </Link>
              </div>
            </div>

            <div className="hero-visual fade-in">
              <div className="hero-card glass">
              <div className="stat-mini">
                <div>
                  <div className="label">Total Income</div>
                  <div className="value" style={{ color: 'var(--accent-400)' }}>₹1,24,500</div>
                </div>
                <i className="fa-solid fa-arrow-trend-up" style={{ color: 'var(--accent-400)', fontSize: '1.4rem' }}></i>
              </div>
              <div className="stat-mini">
                <div>
                  <div className="label">Total Expenses</div>
                  <div className="value" style={{ color: 'var(--error-500)' }}>₹78,300</div>
                </div>
                <i className="fa-solid fa-arrow-trend-down" style={{ color: 'var(--error-500)', fontSize: '1.4rem' }}></i>
              </div>
              <div className="stat-mini">
                <div>
                  <div className="label">Savings</div>
                  <div className="value" style={{ color: 'var(--primary-400)' }}>₹46,200</div>
                </div>
                <i className="fa-solid fa-piggy-bank" style={{ color: 'var(--primary-400)', fontSize: '1.4rem' }}></i>
              </div>
              <div className="stat-mini">
                <div>
                  <div className="label">Budget Status</div>
                  <div className="value" style={{ color: 'var(--accent-400)' }}>Under Budget</div>
                </div>
                <i className="fa-solid fa-circle-check" style={{ color: 'var(--accent-400)', fontSize: '1.4rem' }}></i>
              </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section" id="features">
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Features</div>
            <h2>Everything you need to manage money</h2>
            <p>Powerful tools wrapped in a clean, intuitive interface designed for people who take their finances seriously.</p>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="card feature-card fade-in" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="feature-icon"><i className={`fa-solid ${f.icon}`}></i></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section className="section" id="about" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="about-grid">
            <div>
              <div className="eyebrow" style={{ color: 'var(--primary-400)', fontWeight: 600, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>About FinTrack</div>
              <h2 style={{ marginTop: '0.75rem' }}>Built for people who care about their financial future</h2>
              <p>
                FinTrack brings the experience of a premium SaaS finance dashboard to everyone.
                Whether you're a freelancer, salaried professional, or small business owner,
                FinTrack gives you the tools to understand and optimize your money flow.
              </p>
              <p>
                From tracking every rupee you earn and spend to planning monthly budgets and
                watching your savings grow — FinTrack is your personal finance command center.
              </p>
            </div>
            <div className="glass" style={{ padding: 'var(--sp-8)' }}>
              <div className="about-stats">
                <div className="about-stat">
                  <div className="num"><AnimatedCounter value={50000} prefix="₹" /></div>
                  <div className="lbl">Avg. monthly savings</div>
                </div>
                <div className="about-stat">
                  <div className="num"><AnimatedCounter value={20} suffix="+" /></div>
                  <div className="lbl">REST API endpoints</div>
                </div>
                <div className="about-stat">
                  <div className="num"><AnimatedCounter value={5} /></div>
                  <div className="lbl">Core modules</div>
                </div>
                <div className="about-stat">
                  <div className="num"><AnimatedCounter value={100} suffix="%" /></div>
                  <div className="lbl">Secure &amp; private</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Services</div>
            <h2>One platform, five powerful modules</h2>
            <p>Each module is designed to handle a specific part of your financial life.</p>
          </div>
          <div className="features-grid">
            <div className="card feature-card">
              <div className="feature-icon"><i className="fa-solid fa-user-gear"></i></div>
              <h3>User Management</h3>
              <p>Secure account creation, profile management, and personal data control.</p>
            </div>
            <div className="card feature-card">
              <div className="feature-icon"><i className="fa-solid fa-indian-rupee-sign"></i></div>
              <h3>Income Module</h3>
              <p>Track multiple income sources with dates, descriptions, and full history.</p>
            </div>
            <div className="card feature-card">
              <div className="feature-icon"><i className="fa-solid fa-credit-card"></i></div>
              <h3>Expense Module</h3>
              <p>Categorize spending by payment method — Cash, UPI, Card, or Net Banking.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="cta-section">
            <h2>Ready to take control of your finances?</h2>
            <p>Join FinTrack today and start your journey toward financial freedom.</p>
            <Link to="/register" className="btn btn-primary">
              Create Free Account <i className="fa-solid fa-arrow-right"></i>
            </Link>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="section" id="contact" style={{ paddingTop: 0 }}>
        <div className="container">
          <div className="section-head">
            <div className="eyebrow">Contact</div>
            <h2>Get in touch</h2>
            <p>Have a question or feedback? We'd love to hear from you.</p>
          </div>
          <form className="contact-form glass" style={{ padding: 'var(--sp-8)' }} onSubmit={(e) => e.preventDefault()}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Your name" />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" placeholder="you@example.com" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Message</label>
              <textarea className="form-textarea" placeholder="How can we help?" />
            </div>
            <button className="btn btn-primary" type="submit">
              <i className="fa-solid fa-paper-plane"></i> Send Message
            </button>
          </form>
        </div>
      </section>
    </>
  )
}
