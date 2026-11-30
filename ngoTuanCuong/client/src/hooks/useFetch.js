import { useEffect, useState } from 'react';
import api, { errMsg } from '../lib/api.js';

// Tải dữ liệu; huỷ request khi đổi tham số/unmount (AbortController); giữ data cũ để UI không nháy
export default function useFetch(url, params, enabled = true) {
  const [state, setState] = useState({ data: null, loading: enabled, error: '' });
  const key = JSON.stringify(params);
  useEffect(() => {
    if (!enabled) return undefined;
    const ac = new AbortController();
    setState((s) => ({ ...s, loading: true, error: '' }));
    api.get(url, { params, signal: ac.signal })
      .then((r) => setState({ data: r.data, loading: false, error: '' }))
      .catch((e) => { if (e.code !== 'ERR_CANCELED') setState((s) => ({ ...s, loading: false, error: errMsg(e) })); });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, key, enabled]);
  return state;
}
