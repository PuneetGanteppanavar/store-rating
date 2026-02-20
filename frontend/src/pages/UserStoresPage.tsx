import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import api from '../lib/api';
import { AppShell } from '../components/AppShell';
import type { PaginatedResponse } from '../types/common';

type StoreItem = {
  id: string;
  name: string;
  address: string;
  overallRating: number | null;
  submittedRating: number | null;
};

export const UserStoresPage = () => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'name' | 'address'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const { data } = useQuery({
    queryKey: ['stores', name, address, sortBy, sortOrder, page],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<StoreItem>>('/stores', {
        params: { name, address, sortBy, sortOrder, page, limit: 10 },
      });
      return response.data;
    },
  });

  const submitRatingMutation = useMutation({
    mutationFn: async (payload: { storeId: string; value: number }) =>
      api.post('/ratings', payload),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['stores'] });
    },
  });

  const handleRateStore = (storeId: string, value: number) => {
    submitRatingMutation.mutate({ storeId, value });
  };

  const totalPages = Math.max(1, Math.ceil((data?.total || 0) / (data?.limit || 10)));

  return (
    <AppShell>
      <h2 className="text-xl font-semibold text-slate-900">Stores</h2>
      <p className="mt-1 text-sm text-slate-500">
        Search stores and submit ratings between 1 and 5.
      </p>
      <div className="mt-4 grid gap-3 rounded-lg border border-indigo-200 bg-gradient-to-r from-indigo-100 to-sky-100 p-4 shadow-sm hover:border-indigo-300 hover:shadow-md md:grid-cols-2">
        <input
          value={name}
          onChange={(event) => {
            setPage(1);
            setName(event.target.value);
          }}
          placeholder="Search by store name"
          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
        />
        <input
          value={address}
          onChange={(event) => {
            setPage(1);
            setAddress(event.target.value);
          }}
          placeholder="Search by store address"
          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
        />
        <select
          value={sortBy}
          onChange={(event) => {
            setPage(1);
            setSortBy(event.target.value as 'createdAt' | 'name' | 'address');
          }}
          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="createdAt">Sort: Created At</option>
          <option value="name">Sort: Name</option>
          <option value="address">Sort: Address</option>
        </select>
        <select
          value={sortOrder}
          onChange={(event) => {
            setPage(1);
            setSortOrder(event.target.value as 'asc' | 'desc');
          }}
          className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
        >
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
      <div className="mt-4 space-y-3">
        {data?.items.map((store) => (
          <div
            key={store.id}
            className="rounded-md border border-indigo-200 bg-gradient-to-r from-indigo-100/80 to-sky-100/70 p-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
          >
            <h3 className="text-lg font-semibold text-slate-900">{store.name}</h3>
            <p className="text-sm text-slate-500">{store.address}</p>
            <p className="mt-2 text-sm text-slate-700">
              Overall rating:{' '}
              {store.overallRating ? store.overallRating.toFixed(1) : 'No ratings yet'}
            </p>
            <p className="text-sm text-slate-700">
              Your rating: {store.submittedRating ?? 'Not submitted'}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handleRateStore(store.id, value)}
                  className="rounded-md border border-slate-300 px-3 py-1 text-sm text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  Rate {value}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setPage((oldPage) => Math.max(1, oldPage - 1))}
          disabled={page <= 1}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-40"
        >
          Prev
        </button>
        <span className="text-sm text-slate-700">
          Page {page} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((oldPage) => Math.min(totalPages, oldPage + 1))}
          disabled={page >= totalPages}
          className="rounded-md border border-slate-300 bg-white px-3 py-1 text-sm hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </AppShell>
  );
};
