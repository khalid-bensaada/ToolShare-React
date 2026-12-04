import ReservationsList from '../../components/ReservationsList';

export default function MyReservations() {
  return (
    <section>
      <h1>Mes réservations</h1>
      <ReservationsList basePath="/client/reservations" />
    </section>
  );
}
