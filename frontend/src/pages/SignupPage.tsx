import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ChefHat } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const signupSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirm_password: z.string(),
}).refine((data) => data.password === data.confirm_password, {
  message: "Passwords don't match",
  path: ['confirm_password'],
})

type SignupFormData = z.infer<typeof signupSchema>

export default function SignupPage() {
  const { register: authRegister } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (data: SignupFormData) => {
    setIsSubmitting(true)
    try {
      await authRegister(data.email, data.password, data.full_name, data.phone)
      navigate('/dashboard')
    } catch {
      // Error handled in AuthContext
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="app-shell app-page">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] min-h-[calc(100vh-6rem)]">
          <div className="hidden lg:flex flex-col justify-between rounded-3xl bg-gradient-to-br from-primary-700 via-primary-800 to-gray-900 text-white p-10 xl:p-14 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[url('https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1600&q=80')] bg-cover bg-center" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-primary-200 font-bold text-2xl mb-8">
                <ChefHat className="h-8 w-8" />
                <span>TableEase</span>
              </div>
              <h2 className="text-4xl xl:text-5xl font-bold leading-tight max-w-lg">
                Create an account with a desktop-first layout.
              </h2>
              <p className="mt-5 text-primary-100 max-w-md text-lg">
                Keep the app out of the middle of the screen and use the full width of your monitor.
              </p>
            </div>
            <div className="relative z-10 grid grid-cols-2 gap-4 max-w-md">
              {[
                ['Fast signup', 'Create accounts in seconds'],
                ['Restaurant data', 'Seeded demo content included'],
                ['Responsive', 'Still clean on smaller screens'],
                ['Bookings ready', 'Jump straight into reservations'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                  <div className="font-semibold text-white">{title}</div>
                  <div className="text-sm text-primary-100 mt-1">{desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center lg:justify-end">
            <div className="w-full max-w-md">
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-2 text-primary-600 font-bold text-2xl mb-2">
                  <ChefHat className="h-8 w-8" />
                  <span>TableEase</span>
                </div>
                <h2 className="text-3xl font-bold text-gray-900">Create an account</h2>
                <p className="text-gray-500 mt-2">Start booking restaurants today</p>
              </div>

              <div className="card">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      {...register('full_name')}
                      className="input-field"
                      placeholder="John Doe"
                    />
                    {errors.full_name && <p className="text-red-500 text-xs mt-1">{errors.full_name.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email address</label>
                    <input
                      type="email"
                      {...register('email')}
                      className="input-field"
                      placeholder="you@example.com"
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone (optional)</label>
                    <input
                      type="tel"
                      {...register('phone')}
                      className="input-field"
                      placeholder="+1 (555) 000-0000"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...register('password')}
                        className="input-field pr-10"
                        placeholder="Min. 8 characters"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Confirm Password</label>
                    <input
                      type="password"
                      {...register('confirm_password')}
                      className="input-field"
                      placeholder="••••••••"
                    />
                    {errors.confirm_password && <p className="text-red-500 text-xs mt-1">{errors.confirm_password.message}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full py-3 mt-2"
                  >
                    {isSubmitting ? 'Creating account...' : 'Create Account'}
                  </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500">
                  Already have an account?{' '}
                  <Link to="/login" className="text-primary-600 font-medium hover:underline">
                    Sign in
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
