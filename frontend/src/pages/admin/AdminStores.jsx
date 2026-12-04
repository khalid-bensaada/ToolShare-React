import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { storesApi, usersApi } from '../../api/services';
import { getErrorMessage } from '../../api/client';
import { Field, QueryState } from '../../components/ui';

const EMPTY = { name: '', city: '', address: '', phone: '' };

export default function AdminStores() {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');
  const stores = useQuery({ queryKey: ['stores', 'admin'], queryFn: () => storesApi.list({ limit: 100 }) });
  const managers = useQuery({ queryKey: ['users', 'managers'], queryFn: () => usersApi.list({ role: 'gestionnaire', limit: 100 }) });

  const onError = (e) => setError(getErrorMessage(e));
  const refresh = () => { qc.invalidateQueries({ queryKey: ['stores'] }); qc.invalidateQueries({ queryKey: ['users'] }); qc.invalidateQueries({ queryKey: ['stats'] }); };
  const save = useMutation({
    mutationFn: () => (editId ? storesApi.update(editId, form) : storesApi.create(form)),
    onSuccess: () => { setForm(EMPTY); setEditId(null); setError(''); refresh(); },
    onError,
  });
  const assign = useMutation({ mutationFn: ({ id, managerId }) => storesApi.assignManager(id, managerId), onSuccess: () => { setError(''); refresh(); }, onError });

  const submit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || form.city.trim().length < 2) return setError('Nom et ville obligatoires');
    save.mutate();
  };
  const startEdit = (s) => { setEditId(s._id); setForm({ name: s.name, city: s.city, address: s.address || '', phone: s.phone || '' }); };

  return (
    <section>
      <h1>Magasins</h1>
      <form className="card form" onSubmit={submit} noValidate>
        <h3>{editId ? 'Modifier le magasin' : 'Créer un magasin'}</h3>
        <Field label="Nom"><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Ville"><input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} /></Field>
        <Field label="Adresse"><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
        <Field label="Téléphone"><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="row">
          <button className="btn" type="submit" disabled={save.isPending}>{editId ? 'Enregistrer' : 'Créer'}</button>
          {editId && <button type="button" className="btn secondary" onClick={() => { setEditId(null); setForm(EMPTY); }}>Annuler</button>}
        </div>
      </form>
      <QueryState query={stores} isEmpty={stores.data?.data.length === 0} emptyText="Aucun magasin">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Ville</th><th>Manager</th><th>Affecter</th><th /></tr></thead>
            <tbody>
              {stores.data?.data.map((s) => (
                <tr key={s._id}>
                  <td>{s.name}</td><td>{s.city}</td>
                  <td>{s.manager ? `${s.manager.firstName} ${s.manager.lastName}` : '—'}</td>
                  <td>
                    <select aria-label={`Manager de ${s.name}`} value="" onChange={(e) => e.target.value && assign.mutate({ id: s._id, managerId: e.target.value })}>
                      <option value="">Choisir…</option>
                      {managers.data?.data.map((m) => <option key={m._id} value={m._id}>{m.firstName} {m.lastName}</option>)}
                    </select>
                  </td>
                  <td><button className="btn secondary" onClick={() => startEdit(s)}>Modifier</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </QueryState>
    </section>
  );
}
