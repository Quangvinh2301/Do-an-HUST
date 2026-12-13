import { useState } from 'react'
import { Lock, Plus, Search, Unlock } from 'lucide-react'
import { PageTitle } from '@/components/PageHeading'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { Field, Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/states'
import { errorMessage } from '@/lib/api'
import { useAdminUsers, useCreateAdminUser, useToggleUserActive } from '@/lib/queries'
import type { Role } from '@/lib/types'
import { cn, formatDateSlash, ROLE_LABEL } from '@/lib/utils'
import { toast } from '@/stores/toast'

export function AdminUsersPage() {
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

  return (
    <div className="space-y-6">
      <PageTitle
        title="Giảng viên & Học viên"
        subtitle="Quản lý danh sách tài khoản và phân quyền truy cập theo vai trò."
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
                  <th className="px-5 py-3.5 font-semibold">Người dùng</th>
                  <th className="px-4 py-3.5 font-semibold">Vai trò</th>
                  <th className="px-4 py-3.5 font-semibold">Trạng thái</th>
                  <th className="px-4 py-3.5 font-semibold">Ngày tham gia</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {list.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/25">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={u.fullName} size="sm" />
                        <div>
                          <p className="font-bold">{u.fullName}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tone={
                          u.role === 'ADMIN'
                            ? 'primary'
                            : u.role === 'TEACHER'
                              ? 'info'
                              : 'lavender'
                        }
                      >
                        {ROLE_LABEL[u.role]}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone={u.active ? 'success-soft' : 'danger'}>
                        {u.active ? 'Đang hoạt động' : 'Đã khóa'}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                      {formatDateSlash(u.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        variant="outline"
                        size="sm"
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
                        {u.active ? <Lock /> : <Unlock />}
                        {u.active ? 'Khóa' : 'Mở khóa'}
                      </Button>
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
    </div>
  )
}
