import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Camera, Crown, KeyRound, Lock, LogOut } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/input'
import { SpotlightCard } from '@/components/ui/MotionReveal'
import { NeuralAuroraCanvas } from '@/components/ui/NeuralAuroraCanvas'
import { Select } from '@/components/ui/select'
import { api, errorMessage } from '@/lib/api'
import type { DifficultyLevel } from '@/lib/types'
import { DIFFICULTY_LABEL, ROLE_LABEL } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/stores/toast'

interface ProfileForm {
  fullName: string
  phone: string
  targetBand: number
  currentLevel: DifficultyLevel
  qualification: string
  bio: string
}

export function ProfilePage() {
  const user = useAuthStore((s) => s.user)
  const accessToken = useAuthStore((s) => s.accessToken)
  const updateUser = useAuthStore((s) => s.updateUser)
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [saving, setSaving] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPwd, setChangingPwd] = useState(false)
  const [uploadingAvatar, setUploadingAvatar] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement | null>(null)

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    setUploadingAvatar(true)
    try {
      const uploaded = await api.uploadMedia(file, 'avatars')
      const updated = await api.updateProfile({
        fullName: user.fullName,
        avatarUrl: uploaded.url,
        phone: user.phone ?? null,
        targetBand: user.targetBand ?? 7.5,
        currentLevel: user.currentLevel ?? 'INTERMEDIATE',
        qualification: user.qualification ?? null,
        bio: user.bio ?? null,
      })
      updateUser(updated)
      toast.success('Đã cập nhật ảnh đại diện mới')
    } catch (err) {
      toast.error('Không thể tải ảnh đại diện', errorMessage(err))
    } finally {
      setUploadingAvatar(false)
      e.target.value = ''
    }
  }

  const { register, handleSubmit } = useForm<ProfileForm>({
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
      targetBand: user?.targetBand ?? 7.5,
      currentLevel: user?.currentLevel ?? 'INTERMEDIATE',
      qualification: user?.qualification ?? '',
      bio: user?.bio ?? '',
    },
  })

  const onSubmit = async (values: ProfileForm) => {
    setSaving(true)
    try {
      const updated = await api.updateProfile({
        fullName: values.fullName.trim(),
        avatarUrl: user?.avatarUrl ?? null,
        phone: values.phone.trim() || null,
        targetBand: Number(values.targetBand),
        currentLevel: values.currentLevel,
        qualification: values.qualification.trim() || null,
        bio: values.bio.trim() || null,
      })
      updateUser({
        fullName: updated.fullName,
        avatarUrl: updated.avatarUrl,
        phone: updated.phone,
        targetBand: updated.targetBand,
        currentLevel: updated.currentLevel,
        qualification: updated.qualification,
        bio: updated.bio,
      })
      toast.success('Đã lưu hồ sơ cá nhân lên hệ thống')
    } catch (err) {
      toast.error('Không thể cập nhật hồ sơ', errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error('Mật khẩu mới phải có ít nhất 6 ký tự')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Xác nhận mật khẩu mới không khớp')
      return
    }
    setChangingPwd(true)
    try {
      await api.changePassword({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      toast.success('Đổi mật khẩu thành công')
    } catch (err) {
      toast.error('Không thể đổi mật khẩu', errorMessage(err))
    } finally {
      setChangingPwd(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageTitle
        title="Hồ sơ cá nhân"
        subtitle="Cập nhật thông tin và mục tiêu IELTS để hoàn thiện tiến độ lộ trình trên Dashboard."
      />

      <div className="bento-hero-blue animate-fade-up flex flex-wrap items-center gap-5 p-6 sm:p-7">
        <NeuralAuroraCanvas variant="dark" density={18} className="opacity-80" />
        <div className="animate-aurora-a pointer-events-none absolute -right-14 -top-14 size-56 rounded-full bg-sky-300/25 blur-3xl" />
        <div className="animate-aurora-b pointer-events-none absolute -bottom-16 left-1/3 size-52 rounded-full bg-emerald-300/20 blur-3xl" />

        <div className="relative z-10">
          <div className="rounded-2xl bg-white/15 p-1 shadow-xl ring-1 ring-white/30 backdrop-blur-md">
            <Avatar name={user?.fullName} src={user?.avatarUrl} shape="square" size="xl" />
          </div>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleAvatarChange}
          />
          <button
            type="button"
            disabled={uploadingAvatar}
            onClick={() => avatarInputRef.current?.click()}
            title="Tải ảnh đại diện mới"
            className="absolute -bottom-1.5 -right-1.5 flex size-8 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-blue-600 to-teal-500 text-white shadow-lg transition-transform hover:scale-110 disabled:opacity-60"
          >
            <Camera className="size-3.5" />
          </button>
        </div>
        <div className="relative z-10 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-extrabold text-white sm:text-2xl">{user?.fullName}</h2>
            <span className="inline-flex items-center rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-md">
              {user ? ROLE_LABEL[user.role] : 'Học viên'}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/25 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-200 backdrop-blur-md">
              <Crown className="size-3" /> Gói {user?.planTier ?? 'FREE'}
            </span>
            {user?.studentOrg && (
              <span className="inline-flex items-center rounded-full bg-sky-400/25 px-2.5 py-0.5 text-[11px] font-bold text-sky-100 backdrop-blur-md">
                {user.studentOrg}
              </span>
            )}
            {user?.authProvider && user.authProvider !== 'LOCAL' && !user?.studentOrg && (
              <span className="inline-flex items-center rounded-full bg-sky-400/25 px-2.5 py-0.5 text-[11px] font-bold text-sky-100 backdrop-blur-md">
                Liên kết {user.authProvider === 'GOOGLE' ? 'Google (Gmail)' : 'Facebook'}
              </span>
            )}
            {accessToken && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/25 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100 backdrop-blur-md">
                <KeyRound className="size-3" /> Phiên bảo mật
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-blue-100/90">{user?.email}</p>
          <div className="mt-3.5 max-w-xs space-y-1.5">
            <div className="flex justify-between text-[11px] font-bold text-white">
              <span className="text-blue-100/90">Hạn mức chấm Writing/Speaking AI</span>
              <span className="text-amber-200">
                {(user?.aiQuotaLimit ?? 10) < 0
                  ? 'Không giới hạn'
                  : `${user?.aiQuotaUsed ?? 0}/${user?.aiQuotaLimit ?? 10} lượt`}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-300 via-emerald-300 to-cyan-200 transition-all duration-700"
                style={{
                  width: `${Math.max(
                    8,
                    (user?.aiQuotaLimit ?? 10) < 0
                      ? 100
                      : Math.min(
                          100,
                          Math.round(
                            ((user?.aiQuotaUsed ?? 0) / Math.max(1, user?.aiQuotaLimit ?? 10)) * 100,
                          ),
                        ),
                  )}%`,
                }}
              />
            </div>
          </div>
        </div>
        <div className="relative z-10 flex flex-wrap items-center gap-2">
          {user?.role === 'STUDENT' && (
            <Button
              size="sm"
              className="bg-white bg-none text-blue-700 shadow-lg hover:bg-blue-50"
              asChild
            >
              <Link to="/pricing">
                <Crown className="size-4" /> Nâng cấp gói
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="border-white/30 bg-white/[0.12] text-white hover:border-red-300/60 hover:bg-red-500/25"
            onClick={() => {
              logout()
              qc.clear()
              toast.info('Đã đăng xuất', 'Phiên đăng nhập đã được kết thúc.')
              navigate('/login', { replace: true })
            }}
          >
            <LogOut className="size-4" /> Đăng xuất
          </Button>
        </div>
      </div>

      <SpotlightCard className="animate-fade-up stagger-1 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Họ và tên" htmlFor="pf-name">
            <Input id="pf-name" {...register('fullName', { required: true })} />
          </Field>
          <Field label="Số điện thoại" htmlFor="pf-phone">
            <Input id="pf-phone" placeholder="0912 345 678" {...register('phone')} />
          </Field>
          <Field label="Mục tiêu Band IELTS" htmlFor="pf-band">
            <Select
              id="pf-band"
              className="w-full"
              {...register('targetBand', { valueAsNumber: true })}
            >
              {[5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5].map((b) => (
                <option key={b} value={b}>
                  Band {b.toFixed(1)}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Trình độ hiện tại" htmlFor="pf-level">
            <Select id="pf-level" className="w-full" {...register('currentLevel')}>
              {(['BEGINNER', 'INTERMEDIATE', 'ADVANCED'] as DifficultyLevel[]).map((lvl) => (
                <option key={lvl} value={lvl}>
                  {DIFFICULTY_LABEL[lvl]}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Chứng chỉ / Nền tảng hiện có" htmlFor="pf-qual">
          <Input
            id="pf-qual"
            placeholder="Ví dụ: IELTS 6.0 (2025) hoặc B2 VSTEP"
            {...register('qualification')}
          />
        </Field>

        <Field label="Giới thiệu ngắn & Mục tiêu học tập" htmlFor="pf-bio">
          <Textarea id="pf-bio" {...register('bio')} />
        </Field>

        <div className="flex justify-end pt-2">
          <Button type="submit" loading={saving}>
            Lưu thay đổi
          </Button>
        </div>
        </form>
      </SpotlightCard>

      <SpotlightCard className="animate-fade-up stagger-2 p-6">
        <form onSubmit={handleChangePassword} className="space-y-4">
        <div className="flex items-center gap-2">
          <Lock className="size-4 text-primary" />
          <h3 className="text-base font-bold">Đổi mật khẩu</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Mật khẩu hiện tại" htmlFor="pf-cur-pwd">
            <Input
              id="pf-cur-pwd"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
            />
          </Field>
          <Field label="Mật khẩu mới" htmlFor="pf-new-pwd">
            <Input
              id="pf-new-pwd"
              type="password"
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
          </Field>
          <Field label="Nhập lại mật khẩu mới" htmlFor="pf-cfm-pwd">
            <Input
              id="pf-cfm-pwd"
              type="password"
              minLength={6}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="outline" loading={changingPwd}>
            Cập nhật mật khẩu
          </Button>
        </div>
        </form>
      </SpotlightCard>
    </div>
  )
}
