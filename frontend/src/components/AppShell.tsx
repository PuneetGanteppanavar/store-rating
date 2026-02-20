import type { PropsWithChildren } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const AppShell = ({ children }: PropsWithChildren) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItemsByRole =
    user?.role === 'ADMIN'
      ? [
          { label: 'Dashboard', to: '/admin' },
          { label: 'Users', to: '/admin/users' },
          { label: 'Stores', to: '/admin/stores' },
          { label: 'Update Password', to: '/update-password' },
        ]
      : user?.role === 'STORE_OWNER'
        ? [
            { label: 'Dashboard', to: '/owner' },
            { label: 'Update Password', to: '/update-password' },
          ]
        : [
            { label: 'Stores', to: '/stores' },
            { label: 'Update Password', to: '/update-password' },
          ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-100/70 via-slate-100 to-slate-200/60">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Store Ratings</h1>
              <p className="text-sm text-slate-500">
                Logged in as {user?.email} ({user?.role})
              </p>
            </div>
            <button
              type="button"
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow-md"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
          <nav className="mt-3 flex flex-wrap items-center gap-2">
            {navItemsByRole.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  isActive
                    ? 'rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white shadow-sm'
                    : 'rounded-md bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </div>
  );
};
