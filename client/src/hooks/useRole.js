import { useAuth } from '../context/AuthContext';

export const useIsTeacher = () => {
  const { user } = useAuth();
  return user?.role === 'teacher';
};

export const useIsStudent = () => {
  const { user } = useAuth();
  return user?.role === 'student';
};
