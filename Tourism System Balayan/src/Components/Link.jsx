import { navigate } from '../router.js';

// <a> na hindi nagre-reload ng page (bukas pa rin sa bagong tab kapag Ctrl/⌘-click)
export function Link({ to, state, onClick, ...props }) {
  const handle = (e) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    navigate(to, { state });
  };
  return <a href={to} onClick={handle} {...props} />;
}
