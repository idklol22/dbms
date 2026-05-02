import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import client from '../api/client'
import toast from 'react-hot-toast'
import { User, Mail, Lock, Phone, MapPin, ArrowRight } from 'lucide-react'

export default function RegisterForm() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', password: '', role: 'customer' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await client.post('/auth/register', form)
      toast.success('Account created! Please sign in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fadeIn">
      <h1 className="text-3xl font-bold text-iki-ink mb-2">Create Account</h1>
      <p className="text-iki-drift mb-8">Join the order tracking platform</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-iki-drift" />
          <input id="register-name" type="text" placeholder="Full name" value={form.name} onChange={(e) => update('name', e.target.value)} className="input-field pl-12" required />
        </div>
        <div className="relative">
          <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-iki-drift" />
          <input id="register-email" type="email" placeholder="Email address" value={form.email} onChange={(e) => update('email', e.target.value)} className="input-field pl-12" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="relative">
            <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-iki-drift" />
            <input id="register-phone" type="text" placeholder="Phone" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="input-field pl-12" />
          </div>
          <select id="register-role" value={form.role} onChange={(e) => update('role', e.target.value)} className="input-field">
            <option value="customer">Customer</option>
            <option value="delivery">Delivery Staff</option>
          </select>
        </div>
        <div className="relative">
          <MapPin size={18} className="absolute left-4 top-3.5 text-iki-drift" />
          <input id="register-address" type="text" placeholder="Address" value={form.address} onChange={(e) => update('address', e.target.value)} className="input-field pl-12" />
        </div>
        <div className="relative">
          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-iki-drift" />
          <input id="register-password" type="password" placeholder="Password" value={form.password} onChange={(e) => update('password', e.target.value)} className="input-field pl-12" required minLength={6} />
        </div>
        <button id="register-submit" type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          {loading ? 'Creating...' : 'Create Account'}
          {!loading && <ArrowRight size={18} />}
        </button>
      </form>
      <p className="text-center text-iki-drift mt-6 text-sm">
        Already registered? <Link to="/login" className="text-iki-clay hover:underline font-medium">Sign in</Link>
      </p>
    </div>
  )
}
