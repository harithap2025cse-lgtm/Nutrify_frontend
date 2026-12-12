import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Leaf } from 'lucide-react'
import api from '../services/api'
import { useAuth } from '../context/useAuth'

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const notice = location.state?.notice

  function updateField(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const { data } = await api.post('/api/users/login', form)
      if (!data.token) {
        throw new Error(data.message || 'Unable to sign in.')
      }

      const account = login(data.token)
      navigate(account.role === 'admin' ? '/admin' : '/dashboard', { replace: true })
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Could not connect to Nutrify. Check your server and try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back."
      subtitle="Your mindful routine is right where you left it."
      mode="login"
    >
      {notice && <p className="form-notice" role="status">{notice}</p>}
      <form onSubmit={submit} className="auth-form">
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={updateField}
            required
          />
        </label>

        <label>
          Password
          <div className="password-wrap">
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Enter your password"
              value={form.password}
              onChange={updateField}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(value => !value)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-dark auth-submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Log in'}
          <ArrowUpRight size={17} />
        </button>
      </form>

      <p className="auth-switch">
        New to Nutrify? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  )
}

export function Register() {
  const [form, setForm] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  function updateField(event) {
    setForm(current => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setBusy(true)

    try {
      const payload = {
        ...form,
        age: Number(form.age),
        height: Number(form.height),
        weight: Number(form.weight),
        role: 'user',
      }
      const { data } = await api.post('/api/users/register', payload)

      if (!data.message?.toLowerCase().includes('success')) {
        throw new Error(data.message || 'Registration could not be completed.')
      }

      navigate('/login', {
        replace: true,
        state: { notice: 'Your account is ready. Please log in.' },
      })
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
        requestError.message ||
        'Could not create your account. Check the details and try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="A fresh start."
      subtitle="A little more awareness can go a long way."
      mode="register"
    >
      <form onSubmit={submit} className="auth-form register-form">
        <div className="form-two">
          <label>
            Your name
            <input
              name="name"
              autoComplete="name"
              placeholder="Full name"
              value={form.name}
              onChange={updateField}
              minLength="3"
              required
            />
          </label>
          <label>
            Age
            <input
              name="age"
              type="number"
              min="16"
              placeholder="Age"
              value={form.age}
              onChange={updateField}
              required
            />
          </label>
        </div>

        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={updateField}
            required
          />
        </label>

        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            minLength="8"
            value={form.password}
            onChange={updateField}
            required
          />
        </label>

        <div className="form-two">
          <label>
            Height (cm)
            <input
              name="height"
              type="number"
              min="1"
              placeholder="e.g. 165"
              value={form.height}
              onChange={updateField}
              required
            />
          </label>
          <label>
            Weight (kg)
            <input
              name="weight"
              type="number"
              min="1"
              step="0.1"
              placeholder="e.g. 58"
              value={form.weight}
              onChange={updateField}
              required
            />
          </label>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-dark auth-submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
          <ArrowUpRight size={17} />
        </button>
      </form>

      <p className="auth-switch">
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </AuthShell>
  )
}

function AuthShell({ children, title, subtitle, mode }) {
  return (
    <main className="auth-page">
      <aside className="auth-art">
        <Link to="/" className="brand">
          <span className="brand-mark"><Leaf size={18} /></span>
          nutrify<span className="brand-dot">.</span>
        </Link>
        <div className="auth-art-copy">
          <span className="eyebrow">
            <span className="pulse-dot" /> A MORE MINDFUL EVERYDAY
          </span>
          <h2>Good things<br />grow <em>from within.</em></h2>
          <p>Discover what nourishes you. Build habits that feel like you.</p>
          <div className="auth-art-orbit" aria-hidden="true">✳</div>
        </div>
        <span className="auth-art-foot">NOURISH YOUR EVERYDAY · 2026</span>
      </aside>

      <section className="auth-panel">
        <Link to="/" className="back-home">
          <ArrowLeft size={16} /> Back to home
        </Link>
        <div className="auth-box">
          <div className="auth-mobile-brand">
            <span className="brand-mark"><Leaf size={18} /></span>
            nutrify<span className="brand-dot">.</span>
          </div>
          <span className="section-kicker">
            <span>0{mode === 'login' ? 1 : 2}</span>
            {mode === 'login' ? ' YOUR SPACE' : ' GET STARTED'}
          </span>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
        </div>
        <span className="auth-panel-foot">
          By continuing, you’re choosing a more mindful everyday.
        </span>
      </section>
    </main>
  )
}
