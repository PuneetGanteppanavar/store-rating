import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { AppShell } from '../components/AppShell';

type DashboardStats = {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
};

export const AdminDashboardPage = () => {
  const { data } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: async () => {
      const response = await api.get<DashboardStats>('/admin/dashboard');
      return response.data;
    },
  });

  return (
    <AppShell>
      <h2 className="text-xl font-semibold text-slate-900">Admin Dashboard</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <div className="rounded-md border border-indigo-200 bg-gradient-to-r from-indigo-100 to-indigo-50 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
          <p className="text-sm text-slate-500">Total Users</p>
          <p className="mt-1 text-2xl font-semibold">{data?.totalUsers ?? 0}</p>
        </div>
        <div className="rounded-md border border-sky-200 bg-gradient-to-r from-sky-100 to-sky-50 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
          <p className="text-sm text-slate-500">Total Stores</p>
          <p className="mt-1 text-2xl font-semibold">{data?.totalStores ?? 0}</p>
        </div>
        <div className="rounded-md border border-violet-200 bg-gradient-to-r from-violet-100 to-violet-50 p-4 shadow-sm transition-all hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md">
          <p className="text-sm text-slate-500">Total Ratings</p>
          <p className="mt-1 text-2xl font-semibold">{data?.totalRatings ?? 0}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          to="/admin/users"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow-md"
        >
          Manage Users
        </Link>
        <Link
          to="/admin/stores"
          className="rounded-md bg-slate-100 px-4 py-2 text-sm font-medium text-slate-800 hover:bg-indigo-50 hover:text-indigo-700"
        >
          Manage Stores
        </Link>
      </div>
    </AppShell>
  );
};
