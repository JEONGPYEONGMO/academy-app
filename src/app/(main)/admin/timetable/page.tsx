'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { bkend } from '@/lib/bkend';
import type { Folder, Class } from '@/types';
import { Plus, Folder as FolderIcon, ChevronRight, Clock, Users, Edit2, Trash2 } from 'lucide-react';

const DAYS = ['일', '월', '화', '수', '목', '금', '토'];
const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

export default function TimetablePage() {
  const queryClient = useQueryClient();
  const [selectedFolder, setSelectedFolder] = useState<Folder | null>(null);
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const [folderName, setFolderName] = useState('');
  const [folderColor, setFolderColor] = useState(COLORS[0]);

  const { data: folders = [] } = useQuery<Folder[]>({
    queryKey: ['folders'],
    queryFn: () => bkend.data.list('folders').then(r => r.items ?? r),
  });

  const { data: classes = [] } = useQuery<Class[]>({
    queryKey: ['classes', selectedFolder?._id],
    queryFn: () => bkend.data.list('classes', { folderId: selectedFolder!._id }).then(r => r.items ?? r),
    enabled: !!selectedFolder,
  });

  const createFolder = useMutation({
    mutationFn: (body: { name: string; color: string; order: number }) =>
      bkend.data.create('folders', body),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['folders'] }); setShowFolderModal(false); setFolderName(''); },
  });

  const deleteFolder = useMutation({
    mutationFn: (id: string) => bkend.data.delete('folders', id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['folders'] }); if (selectedFolder) setSelectedFolder(null); },
  });

  const deleteClass = useMutation({
    mutationFn: (id: string) => bkend.data.delete('classes', id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['classes', selectedFolder?._id] }),
  });

  return (
    <div className="flex h-full">
      {/* 폴더 사이드바 */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-700">수업 폴더</h2>
          <button
            onClick={() => setShowFolderModal(true)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500"
          >
            <Plus size={18} />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto p-2 space-y-1">
          {folders.map((folder) => (
            <div
              key={folder._id}
              onClick={() => setSelectedFolder(folder)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer group transition ${
                selectedFolder?._id === folder._id ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-gray-700'
              }`}
            >
              <FolderIcon size={18} style={{ color: folder.color }} />
              <span className="flex-1 text-sm font-medium truncate">{folder.name}</span>
              <ChevronRight size={14} className={selectedFolder?._id === folder._id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'} />
            </div>
          ))}
          {folders.length === 0 && (
            <p className="text-xs text-gray-400 text-center mt-8">폴더를 추가하세요</p>
          )}
        </nav>
      </aside>

      {/* 시간표 영역 */}
      <main className="flex-1 overflow-auto p-6">
        {!selectedFolder ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400">
            <FolderIcon size={48} className="mb-3 opacity-30" />
            <p>왼쪽에서 폴더를 선택하세요</p>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-xl font-bold text-gray-800">{selectedFolder.name}</h1>
                <p className="text-sm text-gray-500 mt-0.5">수업 {classes.length}개</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => deleteFolder.mutate(selectedFolder._id)}
                  className="flex items-center gap-1.5 px-3 py-2 text-sm text-red-600 border border-red-200 rounded-lg hover:bg-red-50"
                >
                  <Trash2 size={14} /> 폴더 삭제
                </button>
                <button
                  onClick={() => { setEditingClass(null); setShowClassModal(true); }}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <Plus size={14} /> 수업 추가
                </button>
              </div>
            </div>

            {/* 수업 카드 그리드 */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {classes.map((cls) => (
                <ClassCard
                  key={cls._id}
                  cls={cls}
                  onEdit={() => { setEditingClass(cls); setShowClassModal(true); }}
                  onDelete={() => deleteClass.mutate(cls._id)}
                />
              ))}
              {classes.length === 0 && (
                <div className="col-span-3 text-center py-16 text-gray-400">
                  <p>이 폴더에 수업이 없습니다.</p>
                  <p className="text-sm mt-1">수업 추가 버튼을 눌러 추가하세요.</p>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* 폴더 생성 모달 */}
      {showFolderModal && (
        <Modal title="폴더 추가" onClose={() => setShowFolderModal(false)}>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">폴더 이름</label>
              <input
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="예: 영어반, 수학반"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">색상</label>
              <div className="flex gap-2 mt-2">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    onClick={() => setFolderColor(c)}
                    className={`w-8 h-8 rounded-full border-2 transition ${folderColor === c ? 'border-gray-800 scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
            <button
              onClick={() => createFolder.mutate({ name: folderName, color: folderColor, order: folders.length })}
              disabled={!folderName.trim()}
              className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              추가
            </button>
          </div>
        </Modal>
      )}

      {/* 수업 추가/수정 모달 */}
      {showClassModal && selectedFolder && (
        <ClassModal
          folderId={selectedFolder._id}
          editingClass={editingClass}
          onClose={() => { setShowClassModal(false); setEditingClass(null); }}
          onSuccess={() => { queryClient.invalidateQueries({ queryKey: ['classes', selectedFolder._id] }); setShowClassModal(false); setEditingClass(null); }}
        />
      )}
    </div>
  );
}

function ClassCard({ cls, onEdit, onDelete }: { cls: Class; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-md transition cursor-pointer group">
      <div className="flex items-start justify-between mb-3">
        <h3 className="font-semibold text-gray-800">{cls.name}</h3>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition">
          <button onClick={onEdit} className="p-1.5 rounded hover:bg-gray-100 text-gray-500"><Edit2 size={14} /></button>
          <button onClick={onDelete} className="p-1.5 rounded hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
        </div>
      </div>
      <div className="space-y-1.5 text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <Clock size={13} />
          <span>{cls.dayOfWeek.map(d => DAYS[d]).join('·')} {cls.startTime}–{cls.endTime}</span>
        </div>
        <div className="flex items-center gap-2">
          <Users size={13} />
          <span>정원 {cls.maxStudents}명</span>
        </div>
      </div>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-bold text-gray-800">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ClassModal({ folderId, editingClass, onClose, onSuccess }: {
  folderId: string;
  editingClass: Class | null;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    name: editingClass?.name ?? '',
    dayOfWeek: editingClass?.dayOfWeek ?? [],
    startTime: editingClass?.startTime ?? '09:00',
    endTime: editingClass?.endTime ?? '10:00',
    maxStudents: editingClass?.maxStudents ?? 10,
    description: editingClass?.description ?? '',
  });

  const handleDayToggle = (day: number) => {
    setForm(f => ({
      ...f,
      dayOfWeek: f.dayOfWeek.includes(day) ? f.dayOfWeek.filter(d => d !== day) : [...f.dayOfWeek, day],
    }));
  };

  const handleSubmit = async () => {
    const body = { ...form, folderId };
    if (editingClass) {
      await bkend.data.update('classes', editingClass._id, body);
    } else {
      await bkend.data.create('classes', body);
    }
    onSuccess();
  };

  return (
    <Modal title={editingClass ? '수업 수정' : '수업 추가'} onClose={onClose}>
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium text-gray-700">수업명</label>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="예: 초급 회화반"
          />
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">요일</label>
          <div className="flex gap-2 mt-1">
            {DAYS.map((d, i) => (
              <button
                key={i}
                onClick={() => handleDayToggle(i)}
                className={`w-9 h-9 rounded-full text-sm font-medium border transition ${
                  form.dayOfWeek.includes(i)
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'border-gray-300 text-gray-600 hover:border-blue-400'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">시작 시간</label>
            <input type="time" value={form.startTime} onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex-1">
            <label className="text-sm font-medium text-gray-700">종료 시간</label>
            <input type="time" value={form.endTime} onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))}
              className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-700">정원</label>
          <input type="number" min={1} value={form.maxStudents} onChange={e => setForm(f => ({ ...f, maxStudents: Number(e.target.value) }))}
            className="mt-1 w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
        </div>
        <button
          onClick={handleSubmit}
          disabled={!form.name.trim() || form.dayOfWeek.length === 0}
          className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 mt-2"
        >
          {editingClass ? '수정' : '추가'}
        </button>
      </div>
    </Modal>
  );
}
