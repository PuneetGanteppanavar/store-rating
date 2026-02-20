import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppShell } from '../components/AppShell';
import api from '../lib/api';
import type { PaginatedResponse } from '../types/common';

type StoreItem = {
  id: string;
  name: string;
  email: string;
  address: string;
  rating: number | null;
};

type StoreOwnerOption = {
  id: string;
  name: string;
  email: string;
};

const createStoreSchema = z.object({
  name: z.string().min(3).max(120),
  email: z.email('Enter a valid email.'),
  address: z.string().max(400),
  ownerId: z.string().optional(),
});

type CreateStoreValues = z.infer<typeof createStoreSchema>;

export const AdminStoresPage = () => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const queryParams = useMemo(
    () => ({
      name: name || undefined,
      email: email || undefined,
      address: address || undefined,
      sortBy,
      sortOrder,
      page,
      limit: 10,
    }),
    [address, email, name, page, sortBy, sortOrder],
  );

  const { data, isFetching } = useQuery({
    queryKey: ['admin-stores', queryParams],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<StoreItem>>('/admin/stores', {
        params: queryParams,
      });
      return response.data;
    },
  });

  const { data: storeOwners } = useQuery({
    queryKey: ['store-owners'],
    queryFn: async () => {
      const response = await api.get<StoreOwnerOption[]>('/admin/store-owners');
      return response.data;
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateStoreValues>({
    resolver: zodResolver(createStoreSchema),
  });

  const createStoreMutation = useMutation({
    mutationFn: async (values: CreateStoreValues) =>
      api.post('/admin/stores', {
        ...values,
        ownerId: values.ownerId || undefined,
      }),
    onSuccess: async () => {
      reset();
      await queryClient.invalidateQueries({ queryKey: ['admin-stores'] });
    },
  });

  const handleCreateStore = async (values: CreateStoreValues) => {
    await createStoreMutation.mutateAsync(values);
  };

  const totalPages = Math.max(1, Math.ceil((data?.total || 0) / (data?.limit || 10)));

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-indigo-200 bg-gradient-to-b from-indigo-100 to-indigo-50 p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold text-slate-900">Stores</h2>
          <p className="mt-1 text-sm text-slate-500">
            View all stores with filters, sorting, and average ratings.
          </p>

          <div className="mt-4 grid gap-2 md:grid-cols-3">
            <input
              value={name}
              onChange={(event) => {
                setPage(1);
                setName(event.target.value);
              }}
              placeholder="Filter by store name"
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            />
            <input
              value={email}
              onChange={(event) => {
                setPage(1);
                setEmail(event.target.value);
              }}
              placeholder="Filter by store email"
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            />
            <input
              value={address}
              onChange={(event) => {
                setPage(1);
                setAddress(event.target.value);
              }}
              placeholder="Filter by store address"
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            />
            <select
              value={sortBy}
              onChange={(event) => {
                setPage(1);
                setSortBy(event.target.value);
              }}
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="createdAt">Sort: Created At</option>
              <option value="name">Sort: Name</option>
              <option value="email">Sort: Email</option>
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

          <div className="mt-4 overflow-hidden rounded-md border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left font-medium text-slate-700">Name</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-700">Email</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-700">Address</th>
                  <th className="px-3 py-2 text-left font-medium text-slate-700">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data?.items.map((store) => (
                  <tr key={store.id} className="hover:bg-indigo-50/70">
                    <td className="px-3 py-2 text-slate-800">{store.name}</td>
                    <td className="px-3 py-2 text-slate-600">{store.email}</td>
                    <td className="px-3 py-2 text-slate-600">{store.address}</td>
                    <td className="px-3 py-2 text-slate-800">
                      {store.rating != null ? store.rating.toFixed(1) : 'No ratings'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3 flex items-center justify-between text-sm">
            <p className="text-slate-600">
              {isFetching ? 'Loading...' : `Total: ${data?.total ?? 0}`}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((oldPage) => Math.max(1, oldPage - 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-40"
              >
                Prev
              </button>
              <span className="text-slate-700">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((oldPage) => Math.min(totalPages, oldPage + 1))}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-sky-200 bg-gradient-to-b from-sky-100 to-sky-50 p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
          <h3 className="text-lg font-semibold text-slate-900">Add Store</h3>
          <form className="mt-4 space-y-3" onSubmit={handleSubmit(handleCreateStore)}>
            <input
              placeholder="Store name"
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
              {...register('name')}
            />
            <p className="text-xs text-red-600">{errors.name?.message}</p>

            <input
              placeholder="Store email"
              type="email"
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
              {...register('email')}
            />
            <p className="text-xs text-red-600">{errors.email?.message}</p>

            <textarea
              placeholder="Store address"
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
              {...register('address')}
            />
            <p className="text-xs text-red-600">{errors.address?.message}</p>

            <select
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
              {...register('ownerId')}
            >
              <option value="">No owner assigned</option>
              {storeOwners?.map((owner) => (
                <option key={owner.id} value={owner.id}>
                  {owner.name} ({owner.email})
                </option>
              ))}
            </select>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow disabled:opacity-40"
            >
              {isSubmitting ? 'Saving...' : 'Create Store'}
            </button>
          </form>
        </section>
      </div>
    </AppShell>
  );
};
