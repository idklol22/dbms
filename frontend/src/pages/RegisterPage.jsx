import RegisterForm from '../components/RegisterForm'
import { Package } from 'lucide-react'

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-iki-cream">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-iki-blush/30 rounded-full blur-3xl" />
        <div className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-iki-sage-light/40 rounded-full blur-3xl" />
      </div>
      <div className="relative glass-card p-8 w-full max-w-md">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-iki-clay flex items-center justify-center">
            <Package size={24} className="text-white" />
          </div>
          <span className="text-2xl font-bold text-iki-ink">OrderTracker</span>
        </div>
        <RegisterForm />
      </div>
    </div>
  )
}
