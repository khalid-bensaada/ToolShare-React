import Shell from './Shell';

const links = [
  { to: '/manager', label: 'Tableau de bord', end: true },
  { to: '/manager/equipment', label: 'Matériel' },
  { to: '/manager/reservations', label: 'Réservations' },
];

export default function ManagerLayout() {
  return <Shell links={links} title="Manager" />;
}
