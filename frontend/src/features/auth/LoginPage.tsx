import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage, USE_MOCK } from '@/lib/api'
import { homePathForRole } from '@/lib/utils'
import { DEMO_ACCOUNTS } from '@/mocks/mockDb'
import { useAuthStore } from '@/stores/auth'
import { AuthShell } from './AuthShell'

const schema = z.object({
  account: z.string().trim().min(1, 'Vui lòng nhập email hoặc tên đăng nhập'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})
type FormValues = z.infer<typeof schema>

const QUICK_ACCOUNTS = USE_MOCK
  ? [
      { label: 'Học viên', email: DEMO_ACCOUNTS.STUDENT.email, password: DEMO_ACCOUNTS.STUDENT.password },
      { label: 'Giảng viên', email: DEMO_ACCOUNTS.TEACHER.email, password: DEMO_ACCOUNTS.TEACHER.password },
      { label: 'Quản trị', email: DEMO_ACCOUNTS.ADMIN.email, password: DEMO_ACCOUNTS.ADMIN.password },
    ]
  : [
      { label: 'Học viên', email: 'student@ielts.local', password: 'password' },
      { label: 'Giảng viên', email: 'teacher@ielts.local', password: 'password' },
      { label: 'Quản trị', email: 'admin@ielts.local', password: 'password' },
    ]

export function LoginPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const from = (useLocation().state as { from?: string } | null)?.from

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const login = useMutation({
    mutationFn: api.login,
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken)
      const roleHome = homePathForRole(user.role)
      const allowFrom =
        from &&
        from !== '/' &&
        (user.role === 'ADMIN'
          ? from.startsWith('/admin')
          : user.role === 'TEACHER'
            ? from.startsWith('/teacher')
            : !from.startsWith('/admin') && !from.startsWith('/teacher'))
      navigate(allowFrom ? from : roleHome, { replace: true })
    },
  })

  return (
    <AuthShell
      title="Đăng nhập"
      subtitle="Chào mừng bạn quay lại! Chọn vai trò demo hoặc nhập tài khoản của bạn."
    >
      <div className="mb-4 flex items-center justify-between rounded-xl bg-primary-soft px-3.5 py-2 text-xs">
        <span className="font-medium text-primary">
          {USE_MOCK ? 'Đang bật Mock Demo (không cần Backend)' : 'Kết nối Backend API (/api/v1)'}
        </span>
        <Badge tone="primary">{USE_MOCK ? 'MOCK' : 'LIVE'}</Badge>
      </div>

      <form onSubmit={handleSubmit((v) => login.mutate(v))} className="space-y-4" noValidate>
        <Field label="Email" htmlFor="account" error={errors.account?.message}>
          <Input
            id="account"
            placeholder={USE_MOCK ? 'student@hust.edu.vn' : 'student@ielts.local'}
            autoComplete="username"
            {...register('account')}
          />
        </Field>
        <Field label="Mật khẩu" htmlFor="password" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            placeholder="••••••"
            autoComplete="current-password"
            {...register('password')}
          />
        </Field>

        {login.error && (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
            {errorMessage(login.error)}
          </p>
        )}

        <Button type="submit" className="w-full" loading={login.isPending}>
          Đăng nhập
        </Button>
      </form>

      <div className="mt-5 space-y-2">
        <p className="text-xs font-semibold text-muted-foreground">
          Tài khoản demo (bấm để điền nhanh):
        </p>
        <div className="grid grid-cols-3 gap-2">
          {QUICK_ACCOUNTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setValue('account', item.email)
                setValue('password', item.password)
              }}
              className="rounded-xl border border-dashed px-2.5 py-2 text-left text-xs transition-colors hover:border-primary hover:bg-primary-soft/50"
            >
              <span className="block font-bold text-foreground">{item.label}</span>
              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                {item.email}
              </span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        Chưa có tài khoản?{' '}
        <Link to="/register" className="font-semibold text-primary hover:underline">
          Đăng ký học viên
        </Link>
      </p>
    </AuthShell>
  )
}
