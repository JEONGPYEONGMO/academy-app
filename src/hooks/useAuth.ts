import { useAuthStore } from '@/stores/auth-store';
import { useRouter } from 'next/navigation';

export function useAuth() {
  const { user, isLoading, login, logout, fetchMe } = useAuthStore();
  const router = useRouter();

  const handleLogin = async (email: string, password: string) => {
    await login(email, password);
    const role = useAuthStore.getState().user?.role;
    if (role === 'admin') router.push('/admin/timetable');
    else if (role === 'instructor') router.push('/instructor/classes');
    else router.push('/student/classes');
  };

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return { user, isLoading, login: handleLogin, logout: handleLogout, fetchMe };
}
