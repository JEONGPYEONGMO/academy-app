'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth-store';
import { bkend } from '@/lib/bkend';
import type { Class, Notice } from '@/types';
import { Clock, Bell, BookOpen } from 'lucide-react';

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function StudentClassesPage() {
  const { user } = useAuthStore();

  const { data: enrollments = [] } = useQuery({
    queryKey: ['enrollments', user?._id],
    queryFn: () => bkend.data.list('enrollments', { studentId: user!._id, status: 'active' }).then(r => r.items ?? r),
    enabled: !!user,
  });

  const classIds: string[] = enrollments.map((e: { classId: string }) => e.classId);

  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ['student-classes', classIds.join(',')],
    queryFn: async () => {
      if (!classIds.length) return [];
      const results = await Promise.all(classIds.map((id: string) => bkend.data.get('classes', id)));
      return results;
    },
    enabled: classIds.length > 0,
  });

  const { data: notices = [] } = useQuery<Notice[]>({
    queryKey: ['student-notices', classIds.join(',')],
    queryFn: async () => {
      if (!classIds.length) return [];
      const results = await Promise.all(
        classIds.map((id: string) => bkend.data.list('notices', { classId: id }).then((r: { items?: Notice[] } | Notice[]) => (Array.isArray(r) ? r : r.items ?? [])))
      );
      return (results.flat() as Notice[]).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
    },
    enabled: classIds.length > 0,
  });

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-xl font-bold text-gray-800 mb-6">내 수업</h1>

      {/* 수업 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {classes.map((cls) => (
          <div key={cls._id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                <BookOpen size={18} className="text-blue-600" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-800">{cls.name}</h2>
                <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                  <Clock size={13} />
                  <span>{cls.dayOfWeek.map((d: number) => DAYS[d]).join('·')} {cls.startTime}–{cls.endTime}</span>
                </div>
              </div>
            </div>
            {cls.description && (
              <p className="text-sm text-gray-500 mt-3 leading-relaxed">{cls.description}</p>
            )}
          </div>
        ))}
        {classes.length === 0 && (
          <div className="col-span-2 text-center py-12 text-gray-400">
            <BookOpen size={36} className="mx-auto mb-2 opacity-30" />
            <p>수강 중인 수업이 없습니다.</p>
          </div>
        )}
      </div>

      {/* 최근 공지사항 */}
      {notices.length > 0 && (
        <div>
          <h2 className="text-base font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Bell size={16} /> 최근 공지사항
          </h2>
          <div className="space-y-2">
            {notices.map((notice) => (
              <div key={notice._id} className="bg-white border border-gray-200 rounded-lg px-4 py-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-800">{notice.title}</p>
                  {notice.isPinned && <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">고정</span>}
                </div>
                <p className="text-xs text-gray-400 mt-1">{new Date(notice.createdAt).toLocaleDateString('ko-KR')}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
