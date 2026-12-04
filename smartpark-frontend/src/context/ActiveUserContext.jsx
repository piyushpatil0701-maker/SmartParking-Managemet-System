import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { userApi } from '../api/userApi';
import { setActiveUserHeader } from '../api/axiosClient';

const KEY = 'smartpark.activeUserId';
const Ctx = createContext(null);

export function ActiveUserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeId, setActiveId] = useState(() => {
    try {
      return Number(localStorage.getItem(KEY)) || null;
    } catch {
      return null;
    }
  });

  const reloadUsers = useCallback(async () => {
    try {
      setUsers(await userApi.list());
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reloadUsers();
  }, [reloadUsers]);

  const user = useMemo(
    () => users.find((u) => u.id === activeId) || users.find((u) => u.userType === 'DRIVER') || users[0] || null,
    [users, activeId]
  );

  useEffect(() => {
    setActiveUserHeader(user?.id ?? null);
    if (user) {
      try {
        localStorage.setItem(KEY, String(user.id));
      } catch {
        /* storage unavailable: the switcher still works for this session */
      }
    }
  }, [user]);

  const value = useMemo(
    () => ({ users, user, loading, error, setActiveUserId: setActiveId, reloadUsers }),
    [users, user, loading, error, reloadUsers]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useActiveUser = () => useContext(Ctx);
