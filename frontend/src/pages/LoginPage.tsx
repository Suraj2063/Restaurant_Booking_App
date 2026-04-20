import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, ChefHat } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormData = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setIsSubmitting(true)
    try {
      await login(data.email, data.password)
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
          <div className="hidden lg:flex flex-col justify-between rounded-3xl bg-gradient-to-br from-gray-900 via-gray-800 to-primary-900 text-white p-10 xl:p-14 relative overflow-hidden">
            <div className="absolute inset-0 opacity-25 bg-[url('https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1600&q=80')] bg-cover bg-center" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 text-primary-300 font-bold text-2xl mb-8">
                <ChefHat className="h-8 w-8" />
                <span>TableEase</span>
              </div>
              <h2 className="text-4xl xl:text-5xl font-bold leading-tight max-w-lg">
                Book better tables without the cramped layout.
              </h2>
              <p className="mt-5 text-gray-300 max-w-md text-lg">
                Sign in, explore restaurants, and manage bookings in a wider desktop workspace.
              </p>
            </div>
            <div className="relative z-10 grid grid-cols-2 gap-4 max-w-md">
              {[
                ['Fast booking', 'Reserve in seconds'],
                ['Live availability', 'See open tables instantly'],
                ['Demo accounts', 'Use seeded test users'],
                ['Desktop first', 'More room on large screens'],
              ].map(([title, desc]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                  <div className="font-semibold text-white">{title}</div>
                  <div className="text-sm text-gray-300 mt-1">{desc}</div>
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
                <h2 className="text-3xl font-bold text-gray-900">Welcome back</h2>
                <p className="text-gray-500 mt-2">Sign in to your account to continue</p>
              </div>

              <div className="card">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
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
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        {...register('password')}
                        className="input-field pr-10"
                        placeholder="••••••••"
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

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="btn-primary w-full py-3"
                  >
                    {isSubmitting ? 'Signing in...' : 'Sign in'}
                  </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-500">
                  Don't have an account?{' '}
                  <Link to="/signup" className="text-primary-600 font-medium hover:underline">
                    Sign up for free
                  </Link>
                </div>
              </div>

              <p className="mt-6 text-center text-xs text-gray-400">
                Demo: admin@example.com / admin123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
