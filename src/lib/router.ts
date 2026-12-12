import { useEffect, useState } from 'react';

export type Route = '/' | '/docs' | '/how-it-works';

const read = (): Route => {
  const h = window.location.hash.replace(/^#/, '');
  if (h.startsWith('/docs')) return '/docs';
  if (h.startsWith('/how-it-works')) return '/how-it-works';
  return '/';
};

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(read());
  useEffect(() => {
    const on = () => {
      setRoute(read());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

/** Scroll to a section of the current page without touching the URL hash (the hash is the route). */
export function jumpTo(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
