import { useQuery } from "@tanstack/react-query";
import { statsApi } from "../api/services";
import { QueryState } from "../components/ui";

const Stat = ({ label, value }) => (
  <div className="card stat">
    <strong>{value}</strong>
    <span>{label}</span>
  </div>
);

export default function Dashboard({ title }) {
  const query = useQuery({ queryKey: ["stats"], queryFn: statsApi.get });
  const s = query.data;
  return (
    <section>
      <h1>{title}</h1>
      <QueryState query={query}>
        {s && (
          <div className="grid">
            {s.stores !== undefined && (
              <Stat label="Magasins" value={s.stores} />
            )}
            <Stat label="Matériels" value={s.equipment} />
            {s.users !== undefined && (
              <Stat label="Utilisateurs" value={s.users} />
            )}
            {Object.entries(s.reservations).map(([k, v]) => (
              <Stat key={k} label={`Réservations ${k}`} value={v} />
            ))}
            {s.late !== undefined && (
              <Stat label="Retours en retard" value={s.late} />
            )}
          </div>
        )}
      </QueryState>
    </section>
  );
}
