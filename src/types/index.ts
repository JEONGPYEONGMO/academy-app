export type UserRole = 'admin' | 'instructor' | 'student';

export interface User {
  _id: string;
  email: string;
  name: string;
  role: UserRole;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  _id: string;
  name: string;       // 예: "영어반", "수학반"
  color: string;      // 폴더 색상
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface Class {
  _id: string;
  folderId: string;
  name: string;          // 수업명
  instructorId: string;
  dayOfWeek: number[];   // 0=일, 1=월 ... 6=토
  startTime: string;     // "HH:mm"
  endTime: string;       // "HH:mm"
  maxStudents: number;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  _id: string;
  classId: string;
  studentId: string;
  enrolledAt: string;
  status: 'active' | 'paused' | 'withdrawn';
}

export interface Attendance {
  _id: string;
  classId: string;
  studentId: string;
  date: string;           // "YYYY-MM-DD"
  status: 'present' | 'absent' | 'late';
  note?: string;
  createdAt: string;
}

export interface Notice {
  _id: string;
  classId: string;
  instructorId: string;
  title: string;
  content: string;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}
