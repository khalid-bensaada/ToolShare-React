import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { equipmentApi } from '../../api/services';
import { QueryState } from '../../components/ui';
import BookingForm from '../../components/BookingForm';

export default function Book() {
  const { equipmentId } = useParams();
  const query = useQuery({ queryKey: ['equipment-item', equipmentId], queryFn: () => equipmentApi.get(equipmentId) });
  const e = query.data;
  return (
    <section>
      <Link to={e ? `/client/stores/${e.store._id}` : '/client'}>← Catalogue</Link>
      <QueryState query={query}>
        {e && (
          <>
            <h1>{e.name}</h1>
            <p>{e.description}</p>
            <p className="muted">{e.category} · {e.store?.name}</p>
            <BookingForm equipment={e} />
          </>
        )}
      </QueryState>
    </section>
  );
}
