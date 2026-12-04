import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { storesApi, usersApi } from '../../api/services';
import { getErrorMessage } from '../../api/client';
import { ROLE_LABEL } from '../../utils/roles';
import { Field, Pagination, QueryState, useDebounced } from '../../components/ui';

const EMPTY = { firstName: '', lastName: '', email: '', password: '', role: 'user', store: '' };

export default function AdminUsers() {
  const qc = useQueryClient();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search);
  const users = useQuery({ queryKey: ['users', { search: debounced, page }], queryFn: () => usersApi.list({ search: debounced, page, limit: 8 }), placeholderData: (p) => p });
  const stores = useQuery({ queryKey: ['stores', 'all'], queryFn: () => storesApi.list({ limit: 100 }) });

  const create = useMutation({
    mutationFn: () => usersApi.create({ ...form, store: form.role === 'gestionnaire' && form.store ? form.store : null }),
    onSuccess: () => { setForm(EMPTY); setError(''); qc.invalidateQueries({ queryKey: ['users'] }); qc.invalidateQueries({ queryKey: ['stores'] }); },
    onError: (e) => setError(getErrorMessage(e)),
  });

  const submit = (e) => {
    e.preventDefault();
    if (form.firstName.trim().length < 2 || form.lastName.trim().length < 2) return setError('Prénom et nom obligatoires');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Email invalide');
    if (form.password.length < 8) return setError('Mot de passe : 8 caractères minimum');
    create.mutate();
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <section>
      <h1>Utilisateurs</h1>
      <form className="card form" onSubmit={submit} noValidate>
        <h3>Créer un compte</h3>
        <Field label="Prénom"><input value={form.firstName} onChange={set('firstName')} /></Field>
        <Field label="Nom"><input value={form.lastName} onChange={set('lastName')} /></Field>
        <Field label="Email"><input type="email" value={form.email} onChange={set('email')} /></Field>
        <Field label="Mot de passe"><input type="password" value={form.password} onChange={set('password')} /></Field>
        <Field label="Rôle">
          <select value={form.role} onChange={set('role')}>
            {Object.entries(ROLE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </Field>
        {form.role === 'gestionnaire' && (
          <Field label="Magasin">
            <select value={form.store} onChange={set('store')}>
              <option value="">Aucun</option>
              {stores.data?.data.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </Field>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn" type="submit" disabled={create.isPending}>Créer</button>
      </form>
      <div className="filters">
        <input aria-label="Rechercher un utilisateur" placeholder="Nom ou email…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>
      <QueryState query={users} isEmpty={users.data?.data.length === 0} emptyText="Aucun utilisateur">
        <div className="table-wrap">
          <table>
            <thead><tr><th>Nom</th><th>Email</th><th>Rôle</th><th>Magasin</th></tr></thead>
            <tbody>
              {users.data?.data.map((u) => (
                <tr key={u._id}><td>{u.firstName} {u.lastName}</td><td>{u.email}</td><td>{ROLE_LABEL[u.role]}</td><td>{u.store?.name || '—'}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={users.data?.page || 1} pages={users.data?.pages || 1} onChange={setPage} />
      </QueryState>
    </section>
  );
}
