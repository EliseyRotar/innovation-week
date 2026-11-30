import { createContext, useContext, useEffect, useState } from 'react';

const RouterCtx = createContext({ path: '/', go: () => {} });

export function Router({ children }) {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const on = () => setPath(location.pathname);
    addEventListener('popstate', on);
    return () => removeEventListener('popstate', on);
  }, []);
  const go = (to) => {
    const [p, hash] = to.split('#');
    if (p && p !== location.pathname) { history.pushState({}, '', to); setPath(p); window.scrollTo(0, 0); }
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }));
  };
  return <RouterCtx.Provider value={{ path, go }}>{children}</RouterCtx.Provider>;
}
export const useRouter = () => useContext(RouterCtx);

export function Link({ to, children, ...props }) {
  const { go, path } = useRouter();
  const current = to === path;
  return (
    <a href={to} aria-current={current ? 'page' : undefined}
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); go(to); }} {...props}>
      {children}
    </a>
  );
}
