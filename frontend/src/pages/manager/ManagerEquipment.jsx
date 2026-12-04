import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { equipmentApi } from '../../api/services';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { Field, QueryState } from '../../components/ui';

export default function ManagerEquipment() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', category: '', description: '' });
  const [error, setError] = useState('');
  const query = useQuery({ queryKey: ['equipment', { storeId: user.store, manager: true }], queryFn: () => equipmentApi.list({ store: user.store, limit: 100 }) });

  const refresh = () => qc.invalidateQueries({ queryKey: ['equipment'] });
  const create = useMutation({
    mutationFn: () => equipmentApi.create(form),
    onSuccess: () => { setForm({ name: '', category: '', description: '' }); setError(''); refresh(); },
    onError: (e) => setError(getErrorMessage(e)),
  });
  const toggle = useMutation({
    mutationFn: (e) => equipmentApi.update(e._id, { name: e.name, status: e.status === 'disponible' ? 'maintenance' : 'disponible' }),
    onSuccess: refresh,
    onError: (e) => setError(getErrorMessage(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError('Le nom est obligatoire (2 caractères min.)');
    create.mutate();
  };

  return (
    <section>
      <h1>Matériel du magasin</h1>
      <form className="card form" onSubmit={submit} noValidate>
        <h3>Ajouter un matériel</h3>
        <Field label="Nom"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Catégorie"><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></Field>
        <Field label="Description"><textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={create.isPending}>Ajouter</button>
      </form>
      <QueryState query={query} isEmpty={query.data?.data.length === 0} emptyText="Aucun matériel">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Catégorie</th><th>Statut</th><th /></tr></thead>
            <tbody>
              {query.data?.data.map((e) => (
                <tr key={e._id}>
                  <td>{e.name}</td><td>{e.category}</td><td>{e.status}</td>
                  <td><button className="btn secondary" onClick={() => toggle.mutate(e)}>{e.status === 'disponible' ? 'Mettre en maintenance' : 'Rendre disponible'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </QueryState>
    </section>
  );
}
