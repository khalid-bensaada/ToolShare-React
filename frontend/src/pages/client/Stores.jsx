import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storesApi } from '../../api/services';
import { Pagination, QueryState, useDebounced } from '../../components/ui';

export default function Stores() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const query = useQuery({
    queryKey: ['stores', { search: debounced, page }],
    queryFn: () => storesApi.list({ search: debounced, page, limit: 6 }),
    placeholderData: (prev) => prev,
  });
  return (
    <section>
      <h1>Nos magasins</h1>
      <div className="filters">
        <input aria-label="Rechercher un magasin" placeholder="Nom ou ville…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>
      <QueryState query={query} isEmpty={query.data?.data.length === 0} emptyText="Aucun magasin">
        <div className="grid">
          {query.data?.data.map((s) => (
            <article className="card" key={s._id}>
              <h3>{s.name}</h3>
              <p className="muted">{s.city}</p>
              <Link className="btn" to={`/client/stores/${s._id}`}>Voir le catalogue</Link>
            </article>
          ))}
        </div>
        <Pagination page={query.data?.page || 1} pages={query.data?.pages || 1} onChange={setPage} />
      </QueryState>
    </section>
  );
}
