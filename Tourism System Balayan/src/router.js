// Maliit na router: totoong URL bawat page (/book, /track, /survey), kaya gumagana
// ang Back button at puwedeng i-share ang link. Walang dagdag na dependency.
import { useEffect, useState } from 'react';

const listeners = new Set();

const read = () => ({
  path: window.location.pathname.replace(/\/+$/, '') || '/',
  query: new URLSearchParams(window.location.search),
  hash: window.location.hash.slice(1),
  state: window.history.state || {},
});

function scrollAfterNavigate(hash) {
  window.requestAnimationFrame(() => {
    const target = hash && document.getElementById(hash);
    if (target) target.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0 });
  });
}

export function navigate(to, { replace = false, state = null } = {}) {
  const url = new URL(to, window.location.origin);
  window.history[replace ? 'replaceState' : 'pushState'](state, '', url.pathname + url.search + url.hash);
  listeners.forEach((notify) => notify());
  scrollAfterNavigate(url.hash.slice(1));
}

export function useLocation() {
  const [location, setLocation] = useState(read);
  useEffect(() => {
    const update = () => setLocation(read());
    listeners.add(update);
    window.addEventListener('popstate', update);
    return () => {
      listeners.delete(update);
      window.removeEventListener('popstate', update);
    };
  }, []);
  return location;
}
