import { useCallback, useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function useSavedCareers() {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [savedItems, setSavedItems] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(false);

  const fetchSaved = useCallback(async () => {
    if (!isAuthenticated) {
      setSavedItems([]);
      setSavedIds(new Set());
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get('/saved-careers');
      const items = data.savedCareers || [];
      setSavedItems(items);
      setSavedIds(new Set(items.map((item) => item.career._id)));
    } catch (err) {
      console.error('Failed to load saved careers:', err);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  const toggleSave = async (career) => {
    if (!isAuthenticated) {
      showToast('Please log in to bookmark careers.', 'info');
      return false;
    }
    const id = career._id || career;
    const isSaved = savedIds.has(id);

    try {
      if (isSaved) {
        await api.delete(`/saved-careers/${id}`);
        setSavedIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        setSavedItems((prev) => prev.filter((item) => item.career._id !== id));
        showToast('Removed from saved careers.', 'info');
      } else {
        await api.post(`/saved-careers/${id}`);
        setSavedIds((prev) => new Set(prev).add(id));
        await fetchSaved();
        showToast('Career bookmarked!', 'success');
      }
      return true;
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
      return false;
    }
  };

  return {
    savedItems,
    savedIds,
    loading,
    toggleSave,
    refreshSaved: fetchSaved,
  };
}
