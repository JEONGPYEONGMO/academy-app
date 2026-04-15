'use client';

import { useAuthStore } from '@/stores/auth-store';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar, Users, BookOpen, Bell, ClipboardList,
  GraduationCap, LogOut, UserCog,
} from 'lucide-react';

const NAV_ADMIN = [
  { href: '/admin/timetable', label: '시간표', icon: Calendar },
  { href: '/admin/classes', label: '수업 관리', icon: BookOpen },
  { href: '/admin/students', label: '학생 관리', icon: Users },
  { href: '/admin/instructors', label: '강사 관리', icon: UserCog },
];

const NAV_INSTRUCTOR = [
  { href: '/instructor/classes', label: '내 수업', icon: BookOpen },
  { href: '/instructor/attendance', label: '출석 관리', icon: ClipboardList },
  { href: '/instructor/notices', label: '공지사항', icon: Bell },
];

const NAV_STUDENT = [
  { href: '/student/classes', label: '내 수업', icon: GraduationCap },
  { href: '/student/attendance', label: '출석 확인', icon: ClipboardList },
  { href: '/student/notices', label: '공지사항', icon: Bell },
];

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!user) router.replace('/login');
  }, [user, router]);

  if (!user) return null;

  const navItems = user.role === 'admin' ? NAV_ADMIN : user.role === 'instructor' ? NAV_INSTRUCTOR : NAV_STUDENT;
  const roleLabel = user.role === 'admin' ? '관리자' : user.role === 'instructor' ? '강사' : '학생';
  const roleBg = user.role === 'admin' ? 'bg-purple-100 text-purple-700' : user.role === 'instructor' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700';

  return (
    <div className="flex h-screen bg-gray-50">
      {/* 사이드 네비게이션 */}
      <nav className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-5 border-b border-gray-200">
          <h1 className="text-base font-bold text-gray-800">학원 관리</h1>
          <div className="mt-3 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600">
              {user.name.slice(0, 1)}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 leading-none">{user.name}</p>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium mt-0.5 inline-block ${roleBg}`}>{roleLabel}</span>
            </div>
          </div>
        </div>
        <ul className="flex-1 p-3 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  pathname.startsWith(href) ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={16} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="p-3 border-t border-gray-200">
          <button
            onClick={() => logout()}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-50 hover:text-red-600 transition"
          >
            <LogOut size={16} />
            로그아웃
          </button>
        </div>
      </nav>

      {/* 메인 콘텐츠 */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
