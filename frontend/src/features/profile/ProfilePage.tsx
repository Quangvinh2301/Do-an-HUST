import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { KeyRound, Lock, LogOut } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Field, Input, Textarea } from '@/components/ui/input'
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

      <div className="card flex flex-wrap items-center gap-4 p-6">
        <Avatar name={user?.fullName} src={user?.avatarUrl} shape="square" size="xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold">{user?.fullName}</h2>
            <Badge tone="lavender">{user ? ROLE_LABEL[user.role] : 'Học viên'}</Badge>
            {accessToken && (
              <Badge tone="success-soft">
                <KeyRound className="size-3.5" /> JWT Bearer đang hoạt động
              </Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{user?.email}</p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="text-danger hover:border-danger/40 hover:bg-danger-soft/50"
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

      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4 p-6">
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

      <form onSubmit={handleChangePassword} className="card space-y-4 p-6">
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
    </div>
  )
}
