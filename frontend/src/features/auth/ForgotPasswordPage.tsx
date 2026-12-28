import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, KeyRound, Mail, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { api, errorMessage } from '@/lib/api'
import { toast } from '@/stores/toast'
import { AuthShell } from './AuthShell'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request')
  const [email, setEmail] = useState('')
  const [otpCode, setOtpCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [demoOtp, setDemoOtp] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [errMsg, setErrMsg] = useState<string | null>(null)

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setLoading(true)
    setErrMsg(null)
    try {
      const res = await api.forgotPassword(email.trim())
      setDemoOtp(res.demoOtp)
      if (res.demoOtp) {
        setOtpCode(res.demoOtp)
      }
      setStep('reset')
      toast.success('Đã tạo mã OTP đặt lại mật khẩu')
    } catch (err) {
      setErrMsg(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      setErrMsg('Mật khẩu mới phải có tối thiểu 6 ký tự.')
      return
    }
    if (newPassword !== confirmPassword) {
      setErrMsg('Xác nhận mật khẩu không khớp.')
      return
    }
    setLoading(true)
    setErrMsg(null)
    try {
      await api.resetPassword({
        email: email.trim(),
        otpCode: otpCode.trim(),
        newPassword,
      })
      setStep('done')
      toast.success('Đặt lại mật khẩu thành công!')
    } catch (err) {
      setErrMsg(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      title="Khôi phục mật khẩu"
      subtitle="Nhập email tài khoản để nhận mã xác thực OTP 6 chữ số và đặt mật khẩu mới."
    >
      <div className="mb-4">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary"
        >
          <ArrowLeft className="size-3.5" /> Quay lại đăng nhập
        </Link>
      </div>

      {step === 'request' && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <Field label="Email đã đăng ký" htmlFor="fp-email">
            <Input
              id="fp-email"
              type="email"
              required
              placeholder="email@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>

          {errMsg && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{errMsg}</p>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            <Mail className="size-4" /> Gửi mã OTP xác thực
          </Button>
        </form>
      )}

      {step === 'reset' && (
        <form onSubmit={handleReset} className="space-y-4">
          {demoOtp ? (
            <div className="rounded-xl border border-primary/25 bg-primary-soft p-3 text-xs text-primary">
              <div className="flex items-center gap-1.5 font-bold">
                <ShieldCheck className="size-4" /> Mã OTP xác thực:
              </div>
              <p className="mt-1 font-mono text-lg font-extrabold tracking-[0.25em]">{demoOtp}</p>
            </div>
          ) : (
            <div className="rounded-xl border border-primary/25 bg-primary-soft/60 p-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5 font-bold text-primary">
                <ShieldCheck className="size-4" /> Đã gửi mã OTP tới email của bạn
              </div>
              <p className="mt-1">
                Vui lòng mở hộp thư (kiểm tra thêm mục Spam/Thư rác) để lấy mã 6 chữ số.
              </p>
            </div>
          )}

          <Field label="Mã OTP (6 chữ số)" htmlFor="fp-otp">
            <Input
              id="fp-otp"
              required
              placeholder="Nhập mã 6 chữ số"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value)}
            />
          </Field>
          <Field label="Mật khẩu mới" htmlFor="fp-new-pwd">
            <Input
              id="fp-new-pwd"
              type="password"
              required
              minLength={6}
              placeholder="Tối thiểu 6 ký tự"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </Field>
          <Field label="Xác nhận mật khẩu mới" htmlFor="fp-confirm-pwd">
            <Input
              id="fp-confirm-pwd"
              type="password"
              required
              minLength={6}
              placeholder="Nhập lại mật khẩu mới"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </Field>

          {errMsg && (
            <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">{errMsg}</p>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            <KeyRound className="size-4" /> Xác nhận đặt lại mật khẩu
          </Button>
        </form>
      )}

      {step === 'done' && (
        <div className="space-y-4 rounded-2xl border bg-success-soft/40 p-5 text-center">
          <CheckCircle2 className="mx-auto size-10 text-success" />
          <h3 className="text-base font-bold">Đặt lại mật khẩu thành công!</h3>
          <p className="text-sm text-muted-foreground">
            Bạn có thể dùng mật khẩu mới để đăng nhập ngay bây giờ.
          </p>
          <Button className="w-full" onClick={() => navigate('/login')}>
            Đi tới trang Đăng nhập
          </Button>
        </div>
      )}
    </AuthShell>
  )
}
