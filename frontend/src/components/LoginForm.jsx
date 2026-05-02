import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import client from '../api/client'
import toast from 'react-hot-toast'
import { Mail, Lock, ArrowRight } from 'lucide-react'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await client.post('/auth/login', { email, password })
      login(data.token, data.user)
      toast.success(`Welcome back, ${data.user.name}!`)
      const routes = { admin: '/admin', delivery: '/delivery', customer: '/dashboard' }
      navigate(routes[data.user.role] || '/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fadeIn">
      <h1 className="text-3xl font-bold text-iki-ink mb-2">Welcome Back</h1>
      <p className="text-iki-drift mb-8">Sign in to track your orders</p>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="relative">
          <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-iki-drift" />
          <input id="login-email" type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field pl-12" required />
        </div>
        <div className="relative">
          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-iki-drift" />
          <input id="login-password" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="input-field pl-12" required />
        </div>
        <button id="login-submit" type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          {loading ? 'Signing in...' : 'Sign In'}
          {!loading && <ArrowRight size={18} />}
        </button>
      </form>
      <p className="text-center text-iki-drift mt-6 text-sm">
        No account? <Link to="/register" className="text-iki-clay hover:underline font-medium">Register here</Link>
      </p>
      <div className="mt-8 p-4 rounded-xl bg-iki-sand/50 border border-iki-stone">
        <p className="text-xs text-iki-graphite font-semibold mb-3 uppercase tracking-wider">Demo Credentials</p>
        <div className="space-y-2 text-xs text-iki-graphite">
          <p><span className="text-iki-clay font-medium">Admin:</span> admin@demo.com</p>
          <p><span className="text-iki-sage font-medium">Customer:</span> john@demo.com</p>
          <p><span className="text-iki-plum font-medium">Delivery:</span> dave@demo.com</p>
          <p className="text-iki-drift">Password for all: password123</p>
        </div>
      </div>
    </div>
  )
}
