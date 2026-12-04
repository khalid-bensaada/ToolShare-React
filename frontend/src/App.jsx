import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { homeFor } from './utils/roles';
import ClientLayout from './layouts/ClientLayout';
import ManagerLayout from './layouts/ManagerLayout';
import AdminLayout from './layouts/AdminLayout';
import Login from './pages/Login';
import { Forbidden, NotFound } from './pages/Errors';
import Dashboard from './pages/Dashboard';
import ReservationDetail from './pages/ReservationDetail';
import ReservationsList from './components/ReservationsList';
import Stores from './pages/client/Stores';
import StoreDetail from './pages/client/StoreDetail';
import Book from './pages/client/Book';
import MyReservations from './pages/client/MyReservations';
import ManagerEquipment from './pages/manager/ManagerEquipment';
import AdminStores from './pages/admin/AdminStores';
import AdminUsers from './pages/admin/AdminUsers';

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/forbidden" element={<Forbidden />} />

      <Route element={<ProtectedRoute roles={['user']} />}>
        <Route path="/client" element={<ClientLayout />}>
          <Route index element={<Stores />} />
          <Route path="stores/:storeId" element={<StoreDetail />} />
          <Route path="equipment/:equipmentId" element={<Book />} />
          <Route path="reservations" element={<MyReservations />} />
          <Route path="reservations/:id" element={<ReservationDetail backTo="/client/reservations" />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['gestionnaire']} />}>
        <Route path="/manager" element={<ManagerLayout />}>
          <Route index element={<Dashboard title="Tableau de bord du magasin" />} />
          <Route path="equipment" element={<ManagerEquipment />} />
          <Route path="reservations" element={<><h1>Réservations du magasin</h1><ReservationsList basePath="/manager/reservations" showUser showSearch /></>} />
          <Route path="reservations/:id" element={<ReservationDetail backTo="/manager/reservations" />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard title="Tableau de bord global" />} />
          <Route path="stores" element={<AdminStores />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="reservations" element={<><h1>Toutes les réservations</h1><ReservationsList basePath="/admin/reservations" showUser showSearch /></>} />
          <Route path="reservations/:id" element={<ReservationDetail backTo="/admin/reservations" />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
