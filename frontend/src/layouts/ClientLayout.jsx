import Shell from './Shell';

const links = [
  { to: '/client', label: 'Magasins', end: true },
  { to: '/client/reservations', label: 'Mes réservations' },
];

export default function ClientLayout() {
  return <Shell links={links} title="Client" />;
}
