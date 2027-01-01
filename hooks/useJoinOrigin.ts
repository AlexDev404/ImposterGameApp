import { useEffect, useState } from 'react';
import { fetchJoinOrigin } from '../lib/api';

/** The address other devices should open. See fetchJoinOrigin. */
export const useJoinOrigin = (): string => {
  const [origin, setOrigin] = useState(window.location.origin);
  useEffect(() => {
    fetchJoinOrigin().then(setOrigin, () => {});
  }, []);
  return origin;
};
