import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Crown, KeyRound, Lock, Plus, Search, Unlock } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/states'
import { api, errorMessage } from '@/lib/api'
import { queryKeys, useAdminUsers, useCreateAdminUser, useToggleUserActive } from '@/lib/queries'
import type { AdminUserItem, PlanTier, Role } from '@/lib/types'
import { cn, formatDateSlash } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function AdminUsersPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useAdminUsers()
  const createUser = useCreateAdminUser()
  const toggleActive = useToggleUserActive()

  const [roleTab, setRoleTab] = useState<'ALL' | Role>('ALL')
  const [keyword, setKeyword] = useState('')
  const [createOpen, setCreateOpen] = useState(false)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('TEACHER')

  const [resetTarget, setResetTarget] = useState<AdminUserItem | null>(null)
  const [resetPwd, setResetPwd] = useState('')
  const [resetting, setResetting] = useState(false)

  const list = (data ?? []).filter((u) => {
    if (roleTab !== 'ALL' && u.role !== roleTab) return false
    if (keyword.trim()) {
      const q = keyword.toLowerCase()
      return u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    }
    return true
  })

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !email.trim()) return
    createUser.mutate(
      {
        fullName: fullName.trim(),
        email: email.trim(),
        role,
        password: password.trim() || undefined,
      },
      {
        onSuccess: () => {
          toast.success('Đã tạo tài khoản mới')
          setFullName('')
          setEmail('')
          setPassword('')
          setCreateOpen(false)
        },
        onError: (err) => toast.error('Không thể tạo tài khoản', errorMessage(err)),
      },
    )
  }

  const handleRoleChange = async (userId: string, nextRole: Role) => {
    try {
      await api.adminUpdateUserRole(userId, nextRole)
      qc.invalidateQueries({ queryKey: queryKeys.adminUsers })
      toast.success('Đã cập nhật vai trò tài khoản')
    } catch (err) {
      toast.error('Không thể đổi vai trò', errorMessage(err))
    }
  }

  const handlePlanChange = async (userId: string, planTier: PlanTier) => {
    try {
      await api.adminUpdateUserPlan(userId, planTier)
      qc.invalidateQueries({ queryKey: queryKeys.adminUsers })
      toast.success(`Đã chuyển gói người dùng sang ${planTier}`)
    } catch (err) {
      toast.error('Không thể đổi gói', errorMessage(err))
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!resetTarget || resetPwd.length < 6) return
    setResetting(true)
    try {
      await api.adminResetUserPassword(resetTarget.id, resetPwd)
      toast.success(`Đã đặt lại mật khẩu cho ${resetTarget.email}`)
      setResetTarget(null)
      setResetPwd('')
    } catch (err) {
      toast.error('Đặt lại mật khẩu thất bại', errorMessage(err))
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageTitle
        title="Giảng viên & Học viên"
        subtitle="Quản lý danh sách tài khoản, phân quyền vai trò, cấp gói Pro/VIP và đặt lại mật khẩu."
        actions={
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Thêm tài khoản
          </Button>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border bg-surface p-1">
          {(
            [
              { key: 'ALL', label: 'Tất cả' },
              { key: 'STUDENT', label: 'Học viên' },
              { key: 'TEACHER', label: 'Giảng viên' },
              { key: 'ADMIN', label: 'Quản trị' },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setRoleTab(t.key)}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors',
                roleTab === t.key
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="relative w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Tìm tên hoặc email..."
            className="pl-9"
          />
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-56" />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-semibold">Người dùng</th>
                  <th className="px-3 py-3 font-semibold">Vai trò</th>
                  <th className="px-3 py-3 font-semibold">Gói &amp; AI Quota</th>
                  <th className="px-3 py-3 font-semibold">Trạng thái</th>
                  <th className="hidden px-3 py-3 font-semibold xl:table-cell">Tham gia</th>
                  <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/25">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={u.fullName} size="sm" />
                        <div className="min-w-0 max-w-[185px]">
                          <p className="truncate font-bold">{u.fullName}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <Select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                        className="h-8 w-28 text-xs"
                      >
                        <option value="STUDENT">Học viên</option>
                        <option value="TEACHER">Giảng viên</option>
                        <option value="ADMIN">Quản trị</option>
                      </Select>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1.5">
                        <Select
                          value={u.planTier ?? 'FREE'}
                          onChange={(e) => handlePlanChange(u.id, e.target.value as PlanTier)}
                          className="h-8 w-[76px] text-xs"
                        >
                          <option value="FREE">FREE</option>
                          <option value="PRO">PRO</option>
                          <option value="VIP">VIP</option>
                        </Select>
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] text-muted-foreground">
                          <Crown className="size-3 text-primary" />
                          {(u.aiQuotaLimit ?? 10) < 0
                            ? '∞'
                            : `${u.aiQuotaUsed ?? 0}/${u.aiQuotaLimit ?? 10}`}
                        </span>
                      </div>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <Badge tone={u.active ? 'success-soft' : 'danger'}>
                        {u.active ? 'Hoạt động' : 'Đã khóa'}
                      </Badge>
                    </td>
                    <td className="hidden whitespace-nowrap px-3 py-3 text-xs text-muted-foreground xl:table-cell">
                      {formatDateSlash(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8"
                          title="Đặt lại mật khẩu"
                          onClick={() => {
                            setResetTarget(u)
                            setResetPwd('')
                          }}
                        >
                          <KeyRound className="size-3.5" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 px-2.5 text-xs"
                          onClick={() =>
                            toggleActive.mutate(u.id, {
                              onSuccess: () =>
                                toast.info(
                                  u.active ? 'Đã khóa tài khoản' : 'Đã mở khóa tài khoản',
                                ),
                              onError: (err) =>
                                toast.error('Không thể cập nhật trạng thái', errorMessage(err)),
                            })
                          }
                        >
                          {u.active ? <Lock className="size-3.5" /> : <Unlock className="size-3.5" />}
                          {u.active ? 'Khóa' : 'Mở'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Thêm tài khoản mới</DialogTitle>
          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <Field label="Họ và tên" htmlFor="u-name">
              <Input
                id="u-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </Field>
            <Field label="Email" htmlFor="u-email">
              <Input
                id="u-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field label="Mật khẩu ban đầu" htmlFor="u-password">
              <Input
                id="u-password"
                type="password"
                minLength={6}
                placeholder="Mặc định: ChangeMe123!"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Field label="Vai trò" htmlFor="u-role">
              <Select
                id="u-role"
                className="w-full"
                value={role}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                <option value="TEACHER">Giảng viên</option>
                <option value="STUDENT">Học viên</option>
                <option value="ADMIN">Quản trị viên</option>
              </Select>
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" loading={createUser.isPending}>
                Tạo tài khoản
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={Boolean(resetTarget)} onOpenChange={(o) => !o && setResetTarget(null)}>
        <DialogContent>
          <DialogTitle className="text-lg font-bold">Đặt lại mật khẩu người dùng</DialogTitle>
          {resetTarget && (
            <form onSubmit={handleResetPassword} className="mt-4 space-y-4">
              <p className="text-xs text-muted-foreground">
                Tài khoản: <strong className="text-foreground">{resetTarget.fullName}</strong> ({resetTarget.email})
              </p>
              <Field label="Mật khẩu mới (tối thiểu 6 ký tự)" htmlFor="admin-reset-pwd">
                <Input
                  id="admin-reset-pwd"
                  type="password"
                  minLength={6}
                  required
                  value={resetPwd}
                  onChange={(e) => setResetPwd(e.target.value)}
                />
              </Field>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setResetTarget(null)}>
                  Hủy
                </Button>
                <Button type="submit" loading={resetting}>
                  Xác nhận đổi mật khẩu
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
