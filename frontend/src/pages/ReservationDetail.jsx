import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { reservationsApi } from '../api/services';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';
import { QueryState, StatusBadge } from '../components/ui';
import ReservationActions from '../components/ReservationActions';

export default function ReservationDetail({ backTo }) {
  const { id } = useParams();
  const { user } = useAuth();
  const query = useQuery({ queryKey: ['reservation', id], queryFn: () => reservationsApi.get(id) });
  const r = query.data;

  return (
    <section>
      <Link to={backTo}>← Retour</Link>
      <QueryState query={query}>
        {r && (
          <>
            <div className="card">
              <h2>{r.equipment?.name} <StatusBadge status={r.status} /></h2>
              <ul>
                <li>Magasin : {r.store?.name} ({r.store?.city})</li>
                <li>Client : {r.user?.firstName} {r.user?.lastName} ({r.user?.email})</li>
                <li>Début : {formatDate(r.startAt)}</li>
                <li>Fin : {formatDate(r.endAt)} ({r.durationHours} h)</li>
                <li>Remise : {formatDate(r.handedOverAt)}</li>
                <li>Retour : {formatDate(r.returnedAt)}</li>
                {r.status === 'terminée' && <li>Retard : {r.delayMinutes} min</li>}
                {r.damageNotes && <li>Dommages : {r.damageNotes}</li>}
              </ul>
            </div>
            <ReservationActions reservation={r} role={user.role} />
          </>
        )}
      </QueryState>
    </section>
  );
}
