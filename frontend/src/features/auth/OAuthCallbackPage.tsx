import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loader2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { api, errorMessage } from '@/lib/api'
import { homePathForRole } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

export function OAuthCallbackPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '')
    const params = new URLSearchParams(hash)
    const code = params.get('code')
    const legacyToken = params.get('token')
    const err = params.get('error')

    // Immediately scrub sensitive OAuth fragment from browser address bar & history
    if (window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname)
    }

    if (err) {
      setError(err)
      return
    }
    if (code) {
      api
        .exchangeOAuthCode(code)
        .then(({ user, accessToken }) => {
          setAuth(user, accessToken)
          toast.success('Đăng nhập thành công!', `Chào mừng ${user.fullName} quay lại IELTS HUST AI.`)
          navigate(homePathForRole(user.role), { replace: true })
        })
        .catch((e) => {
          useAuthStore.getState().logout()
          setError(errorMessage(e))
        })
      return
    }
    if (!legacyToken) {
      setError('Không nhận được mã xác thực từ cổng OAuth2.')
      return
    }

    // Backwards-compatible fallback while rolling out backend exchange endpoint
    useAuthStore.setState({ accessToken: legacyToken })
    api
      .me()
      .then((user) => {
        setAuth(user, legacyToken)
        toast.success('Đăng nhập thành công!', `Chào mừng ${user.fullName} quay lại IELTS HUST AI.`)
        navigate(homePathForRole(user.role), { replace: true })
      })
      .catch((e) => {
        useAuthStore.getState().logout()
        setError(errorMessage(e))
      })
  }, [navigate, setAuth])

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-6">
        <div className="card max-w-md space-y-4 p-8 text-center">
          <XCircle className="mx-auto size-12 text-danger" />
          <h1 className="text-lg font-extrabold">Đăng nhập OAuth2 không thành công</h1>
          <p className="text-sm text-muted-foreground">{error}</p>
          <Button className="w-full" asChild>
            <Link to="/login">Quay lại trang đăng nhập</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <div className="card flex flex-col items-center gap-3 p-8 text-center">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-semibold">Đang hoàn tất xác thực tài khoản...</p>
      </div>
    </div>
  )
}
