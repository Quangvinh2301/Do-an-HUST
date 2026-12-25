import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'
import { AuthShell } from './AuthShell'
import { SocialAuthSection } from './SocialAuthSection'

const schema = z
  .object({
    fullName: z.string().trim().min(2, 'Họ tên tối thiểu 2 ký tự'),
    email: z.string().trim().email('Email không hợp lệ'),
    password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu xác nhận không khớp',
  })

type FormValues = z.infer<typeof schema>

export function RegisterPage() {
  const setAuth = useAuthStore((s) => s.setAuth)
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const registerMutation = useMutation({
    mutationFn: (v: FormValues) =>
      api.register({
        fullName: v.fullName,
        email: v.email,
        password: v.password,
      }),
    onSuccess: ({ user, accessToken }) => {
      setAuth(user, accessToken)
      toast.success('Đăng ký thành công', 'Chào mừng bạn đến với IELTS HUST!')
      navigate('/', { replace: true })
    },
  })

  return (
    <AuthShell
      title="Tạo tài khoản học viên"
      subtitle="Bắt đầu hành trình luyện thi IELTS với lộ trình cá nhân hóa."
    >
      <SocialAuthSection mode="register" />

      <form
        onSubmit={handleSubmit((v) => registerMutation.mutate(v))}
        className="mt-4 space-y-4"
        noValidate
      >
        <Field label="Họ và tên" htmlFor="fullName" error={errors.fullName?.message}>
          <Input id="fullName" placeholder="Nguyễn Văn A" {...register('fullName')} />
        </Field>
        <Field label="Email" htmlFor="reg-email" error={errors.email?.message}>
          <Input id="reg-email" type="email" placeholder="ban@hust.edu.vn" {...register('email')} />
        </Field>
        <Field label="Mật khẩu" htmlFor="reg-password" error={errors.password?.message}>
          <Input id="reg-password" type="password" placeholder="••••••" {...register('password')} />
        </Field>
        <Field
          label="Xác nhận mật khẩu"
          htmlFor="confirmPassword"
          error={errors.confirmPassword?.message}
        >
          <Input
            id="confirmPassword"
            type="password"
            placeholder="••••••"
            {...register('confirmPassword')}
          />
        </Field>

        {registerMutation.error && (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
            {errorMessage(registerMutation.error)}
          </p>
        )}

        <Button type="submit" className="w-full" loading={registerMutation.isPending}>
          Đăng ký và bắt đầu học
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Đã có tài khoản?{' '}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Đăng nhập ngay
        </Link>
      </p>
    </AuthShell>
  )
}
