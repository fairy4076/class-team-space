import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useUserRole = () => {
  const { user } = useAuth();
  const [isTeacher, setIsTeacher] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkRole = async () => {
      if (!user) {
        setIsTeacher(false);
        setLoading(false);
        return;
      }

      try {
        const { data, error } = await (supabase as any)
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'teacher')
          .single();

        setIsTeacher(!!data && !error);
      } catch (error) {
        setIsTeacher(false);
      } finally {
        setLoading(false);
      }
    };

    checkRole();
  }, [user]);

  return { isTeacher, loading };
};