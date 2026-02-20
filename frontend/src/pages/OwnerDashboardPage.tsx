import { useQuery } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import api from '../lib/api';
import { AppShell } from '../components/AppShell';

type OwnerDashboard = {
  storeId: string;
  storeName: string;
  averageRating: number | null;
  ratings: Array<{
    ratingId: string;
    value: number;
    user: {
      id: string;
      name: string;
      email: string;
    };
  }>;
};

export const OwnerDashboardPage = () => {
  const [sortBy, setSortBy] = useState<'name' | 'email' | 'value'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const { data } = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: async () => {
      const response = await api.get<OwnerDashboard>('/stores/owner/dashboard');
      return response.data;
    },
  });

  const sortedRatings = useMemo(() => {
    const ratings = data?.ratings ?? [];
    const direction = sortOrder === 'asc' ? 1 : -1;

    return [...ratings].sort((left, right) => {
      if (sortBy === 'value') {
        return (left.value - right.value) * direction;
      }

      if (sortBy === 'name') {
        return left.user.name.localeCompare(right.user.name) * direction;
      }

      return left.user.email.localeCompare(right.user.email) * direction;
    });
  }, [data?.ratings, sortBy, sortOrder]);

  return (
    <AppShell>
      <h2 className="text-xl font-semibold text-slate-900">Store Owner Dashboard</h2>
      <p className="mt-1 text-sm text-slate-500">
        Store: {data?.storeName ?? 'N/A'} | Average rating:{' '}
        {data?.averageRating ? data.averageRating.toFixed(1) : 'No ratings yet'}
      </p>
      <div className="mt-4 flex gap-2">
        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as 'name' | 'email' | 'value')}
          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="name">Sort: User Name</option>
          <option value="email">Sort: User Email</option>
          <option value="value">Sort: Rating</option>
        </select>
        <select
          value={sortOrder}
          onChange={(event) => setSortOrder(event.target.value as 'asc' | 'desc')}
          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      <div className="mt-4 overflow-hidden rounded-md border border-indigo-200 bg-gradient-to-b from-indigo-100 to-indigo-50 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-slate-700">User Name</th>
              <th className="px-4 py-3 text-left font-medium text-slate-700">Email</th>
              <th className="px-4 py-3 text-left font-medium text-slate-700">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sortedRatings.map((item) => (
              <tr key={item.ratingId} className="hover:bg-indigo-50/70">
                <td className="px-4 py-3 text-slate-800">{item.user.name}</td>
                <td className="px-4 py-3 text-slate-600">{item.user.email}</td>
                <td className="px-4 py-3 text-slate-800">{item.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
};
