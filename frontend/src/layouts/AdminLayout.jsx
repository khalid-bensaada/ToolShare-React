import Shell from './Shell';

const links = [
  { to: '/admin', label: 'Tableau de bord', end: true },
  { to: '/admin/stores', label: 'Magasins' },
  { to: '/admin/users', label: 'Utilisateurs' },
  { to: '/admin/reservations', label: 'Réservations' },
];

export default function AdminLayout() {
  return <Shell links={links} title="Admin" />;
}
