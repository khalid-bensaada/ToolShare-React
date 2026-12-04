import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storesApi } from '../../api/services';
import { QueryState } from '../../components/ui';
import EquipmentCatalog from '../../components/EquipmentCatalog';

export default function StoreDetail() {
  const { storeId } = useParams();
  const query = useQuery({ queryKey: ['store', storeId], queryFn: () => storesApi.get(storeId) });
  return (
    <section>
      <Link to="/client">← Magasins</Link>
      <QueryState query={query}>
        {query.data && (
          <>
            <h1>{query.data.name}</h1>
            <p className="muted">{query.data.address} — {query.data.city} {query.data.phone}</p>
            <EquipmentCatalog storeId={storeId} linkPrefix="/client/equipment" />
          </>
        )}
      </QueryState>
    </section>
  );
}
