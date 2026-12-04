import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { equipmentApi } from '../api/services';
import { Pagination, QueryState, useDebounced } from './ui';

export default function EquipmentCatalog({ storeId, linkPrefix }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);

  const query = useQuery({
    queryKey: ['equipment', { storeId, search: debounced, category, page }],
    queryFn: () => equipmentApi.list({ store: storeId, search: debounced, category, page, limit: 6 }),
    placeholderData: (prev) => prev,
  });

  return (
    <section>
      <div className="filters">
        <input
          aria-label="Rechercher du matériel"
          placeholder="Rechercher du matériel…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        />
        <select aria-label="Catégorie" value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}>
          <option value="">Toutes catégories</option>
          <option value="Outillage">Outillage</option>
          <option value="Mesure">Mesure</option>
        </select>
      </div>
      <QueryState query={query} isEmpty={query.data?.data.length === 0} emptyText="Aucun matériel trouvé">
        <div className="grid">
          {query.data?.data.map((e) => (
            <article className="card" key={e._id}>
              <h3>{e.name}</h3>
              <p className="muted">{e.category}</p>
              <p>{e.description}</p>
              <span className={`badge ${e.status === 'disponible' ? 'b-green' : 'b-gray'}`}>{e.status}</span>
              {e.status === 'disponible' && linkPrefix && (
                <Link className="btn" to={`${linkPrefix}/${e._id}`}>Réserver</Link>
              )}
            </article>
          ))}
        </div>
        <Pagination page={query.data?.page || 1} pages={query.data?.pages || 1} onChange={setPage} />
      </QueryState>
    </section>
  );
}
