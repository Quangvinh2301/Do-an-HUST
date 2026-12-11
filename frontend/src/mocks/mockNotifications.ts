import type {
  CourseStudentOption,
  NotificationItem,
  NotificationPreferences,
  SendNotificationPayload,
  SendNotificationResult,
  UpdateNotificationPreferencesPayload,
} from '@/lib/types'

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'mock-notif-1',
    type: 'SUBMISSION_GRADED',
    title: 'Bài Writing Task 2 đã được AI chấm',
    message: 'Bài Writing Task 2 của bạn đạt Band 7.0. Xem nhận xét chi tiết từng tiêu chí ngay.',
    actionUrl: '/history',
    courseId: 'c0000001-0000-0000-0000-000000000001',
    courseTitle: 'Foundation IELTS 5.5',
    senderName: 'Hệ thống IELTS HUST',
    recipientName: 'Nguyễn Minh Anh',
    recipientEmail: 'student@ielts.local',
    read: false,
    readAt: null,
    emailRequested: true,
    emailStatus: 'SENT',
    emailSentAt: new Date(Date.now() - 3600_000).toISOString(),
    emailError: null,
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: 'mock-notif-2',
    type: 'TEACHER_ANNOUNCEMENT',
    title: 'Nhắc lịch ôn tập Writing & Speaking tuần này',
    message: 'Thầy/Cô đã mở bộ Flashcard mới và bài luyện tập Giai đoạn 2. Các bạn hoàn thành trước cuối tuần nhé!',
    actionUrl: '/courses/c0000001-0000-0000-0000-000000000001',
    courseId: 'c0000001-0000-0000-0000-000000000001',
    courseTitle: 'Foundation IELTS 5.5',
    senderName: 'GV. Trần Thu Hà',
    recipientName: 'Nguyễn Minh Anh',
    recipientEmail: 'student@ielts.local',
    read: false,
    readAt: null,
    emailRequested: true,
    emailStatus: 'SENT',
    emailSentAt: new Date(Date.now() - 7200_000).toISOString(),
    emailError: null,
    createdAt: new Date(Date.now() - 7200_000).toISOString(),
  },
  {
    id: 'mock-notif-3',
    type: 'FINAL_EXAM_UNLOCKED',
    title: 'Bạn đã mở khóa Final Exam!',
    message: 'Hoàn thành đủ bài giảng bắt buộc. Bạn có thể tham dự bài thi cuối khóa ngay.',
    actionUrl: '/learn/c0000001-0000-0000-0000-000000000001/5ec00001-0000-0000-0000-000000000001/final-test',
    courseId: 'c0000001-0000-0000-0000-000000000001',
    courseTitle: 'Foundation IELTS 5.5',
    senderName: 'Hệ thống IELTS HUST',
    recipientName: 'Nguyễn Minh Anh',
    recipientEmail: 'student@ielts.local',
    read: true,
    readAt: new Date(Date.now() - 86400_000).toISOString(),
    emailRequested: false,
    emailStatus: 'NONE',
    emailSentAt: null,
    emailError: null,
    createdAt: new Date(Date.now() - 86400_000).toISOString(),
  },
]

const MOCK_SENT: NotificationItem[] = [MOCK_NOTIFICATIONS[1]]

let MOCK_PREFS: NotificationPreferences = {
  emailEnabled: true,
  emailOnGraded: true,
  emailOnAnnouncement: true,
  emailOnDeadline: true,
  emailOnEnrollment: true,
  mailServiceEnabled: true,
}

const MOCK_STUDENTS: CourseStudentOption[] = [
  {
    userId: '22222222-2222-2222-2222-222222222222',
    fullName: 'Nguyễn Minh Anh',
    email: 'student@ielts.local',
    progressPercentage: 83.33,
  },
  {
    userId: '22222222-2222-2222-2222-222222222223',
    fullName: 'Lê Hoàng Nam',
    email: 'student2@ielts.local',
    progressPercentage: 66.67,
  },
]

export const mockNotifications = {
  listMine(unreadOnly?: boolean): NotificationItem[] {
    return unreadOnly
      ? MOCK_NOTIFICATIONS.filter((n) => !n.read)
      : [...MOCK_NOTIFICATIONS]
  },
  unreadCount(): number {
    return MOCK_NOTIFICATIONS.filter((n) => !n.read).length
  },
  markRead(id: string): NotificationItem {
    const found = MOCK_NOTIFICATIONS.find((n) => n.id === id) ?? MOCK_NOTIFICATIONS[0]
    found.read = true
    found.readAt = new Date().toISOString()
    return { ...found }
  },
  markAllRead(): number {
    const now = new Date().toISOString()
    for (const n of MOCK_NOTIFICATIONS) {
      n.read = true
      n.readAt = now
    }
    return 0
  },
  deleteMine(id: string) {
    const idx = MOCK_NOTIFICATIONS.findIndex((n) => n.id === id)
    if (idx >= 0) MOCK_NOTIFICATIONS.splice(idx, 1)
  },
  getPreferences(): NotificationPreferences {
    return { ...MOCK_PREFS }
  },
  updatePreferences(payload: UpdateNotificationPreferencesPayload): NotificationPreferences {
    MOCK_PREFS = { ...MOCK_PREFS, ...payload }
    return { ...MOCK_PREFS }
  },
  listSent(): NotificationItem[] {
    return [...MOCK_SENT]
  },
  listStudents(): CourseStudentOption[] {
    return [...MOCK_STUDENTS]
  },
  sendManual(payload: SendNotificationPayload): SendNotificationResult {
    const item: NotificationItem = {
      id: `mock-sent-${Date.now()}`,
      type:
        payload.targetScope === 'ALL_STUDENTS'
          ? 'SYSTEM_ANNOUNCEMENT'
          : 'TEACHER_ANNOUNCEMENT',
      title: payload.title,
      message: payload.message,
      actionUrl: payload.actionUrl ?? '/notifications',
      courseId: payload.courseId ?? null,
      courseTitle: payload.courseId ? 'Khóa học IELTS' : null,
      senderName: 'Giảng viên / Admin',
      recipientName: 'Nguyễn Minh Anh',
      recipientEmail: 'student@ielts.local',
      read: false,
      readAt: null,
      emailRequested: payload.sendEmail,
      emailStatus: payload.sendEmail ? 'SENT' : 'NONE',
      emailSentAt: payload.sendEmail ? new Date().toISOString() : null,
      emailError: null,
      createdAt: new Date().toISOString(),
    }
    MOCK_SENT.unshift(item)
    MOCK_NOTIFICATIONS.unshift(item)
    return {
      recipientCount: 1,
      emailsQueued: payload.sendEmail ? 1 : 0,
      emailsSkipped: 0,
      notifications: [item],
    }
  },
  retryEmail(id: string): NotificationItem {
    const found = MOCK_SENT.find((n) => n.id === id) ?? MOCK_SENT[0]
    found.emailRequested = true
    found.emailStatus = 'SENT'
    found.emailSentAt = new Date().toISOString()
    found.emailError = null
    return { ...found }
  },
}
