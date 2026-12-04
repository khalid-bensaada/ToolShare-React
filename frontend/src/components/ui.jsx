import { useEffect, useState } from 'react';
import { getErrorMessage } from '../api/client';

export function QueryState({ query, emptyText = 'Aucun résultat', isEmpty, children }) {
  if (query.isLoading) return <p className="state" role="status">Chargement…</p>;
  if (query.isError) return <p className="state error" role="alert">{getErrorMessage(query.error)}</p>;
  if (isEmpty) return <p className="state">{emptyText}</p>;
  return children;
}

export function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="pagination">
      <button className="btn secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>Précédent</button>
      <span>Page {page} / {pages}</span>
      <button className="btn secondary" disabled={page >= pages} onClick={() => onChange(page + 1)}>Suivant</button>
    </div>
  );
}

export function StatusBadge({ status }) {
  const cls = { 'confirmée': 'b-blue', 'en cours': 'b-orange', 'terminée': 'b-green', 'annulée': 'b-gray' }[status] || 'b-gray';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="error" role="alert">{error}</small>}
    </label>
  );
}

export function useDebounced(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
