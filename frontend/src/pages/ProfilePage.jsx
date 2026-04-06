import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user } = useAuth();
  const role = String(user?.role || '').toLowerCase();

  return (
    <section className="grid gap narrow">
      <div className="card">
        <h2>My Profile</h2>
        <p className="muted">Name: {user?.name || 'User'}</p>
        <p className="muted">Email: {user?.email || 'Not available'}</p>
        <p className="muted">Role: {role || 'customer'}</p>
      </div>
    </section>
  );
}
