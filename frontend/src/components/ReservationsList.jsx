import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { reservationsApi } from '../api/services';
import { formatDate } from '../utils/format';
import { Pagination, QueryState, StatusBadge, useDebounced } from './ui';

const STATUSES = ['confirmée', 'en cours', 'terminée', 'annulée'];

export default function ReservationsList({ basePath, showUser = false, showSearch = false }) {
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);

  const query = useQuery({
    queryKey: ['reservations', { status, search: debounced, page }],
    queryFn: () => reservationsApi.list({ status, search: debounced, page, limit: 8 }),
    placeholderData: (prev) => prev,
  });

  return (
    <section>
      <div className="filters">
        <select aria-label="Filtrer par statut" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">Tous les statuts</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {showSearch && (
          <input aria-label="Rechercher" placeholder="Matériel ou client…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        )}
      </div>
      <QueryState query={query} isEmpty={query.data?.data.length === 0} emptyText="Aucune réservation">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Matériel</th>{showUser && <th>Client</th>}<th>Magasin</th><th>Début</th><th>Durée</th><th>Statut</th><th /></tr>
            </thead>
            <tbody>
              {query.data?.data.map((r) => (
                <tr key={r._id}>
                  <td>{r.equipment?.name}</td>
                  {showUser && <td>{r.user?.firstName} {r.user?.lastName}</td>}
                  <td>{r.store?.name}</td>
                  <td>{formatDate(r.startAt)}</td>
                  <td>{r.durationHours} h</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td><Link to={`${basePath}/${r._id}`}>Détails</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={query.data?.page || 1} pages={query.data?.pages || 1} onChange={setPage} />
      </QueryState>
    </section>
  );
}
