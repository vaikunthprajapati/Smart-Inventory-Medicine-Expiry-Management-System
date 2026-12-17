import { expiryState, expiryLabel } from '../utils/format';
export function ExpiryBadge({ date }) {
  const s = expiryState(date);
  return <span className={`badge ${s}`}>{expiryLabel(date)}</span>;
}
export const Loading = ({ text = 'Loading…' }) => <div className="state">{text}</div>;
export const ErrorState = ({ message, onRetry }) => (
  <div className="state err">{message}{onRetry && <><br /><button className="btn" onClick={onRetry}>Try again</button></>}</div>
);
export const Empty = ({ children }) => <div className="state">{children}</div>;
export function Drawer({ title, onClose, children }) {
  return (
    <div className="scrim" onClick={onClose}>
      <aside className="drawer" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <header><h2>{title}</h2><button className="btn ghost" onClick={onClose} aria-label="Close">Close</button></header>
        {children}
      </aside>
    </div>
  );
}
