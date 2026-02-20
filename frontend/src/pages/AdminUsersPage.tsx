import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AppShell } from '../components/AppShell';
import api from '../lib/api';
import type { PaginatedResponse } from '../types/common';

type AdminUser = {
  id: string;
  name: string;
  email: string;
  address: string;
  role: 'ADMIN' | 'USER' | 'STORE_OWNER';
  ownerAverageRating?: number | null;
};

const createUserSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.email('Enter a valid email.'),
  address: z.string().max(400),
  password: z
    .string()
    .min(8)
    .max(16)
    .regex(
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/,
      'Use 8-16 chars with one uppercase and one special character.',
    ),
  role: z.enum(['ADMIN', 'USER', 'STORE_OWNER']),
});

type CreateUserValues = z.infer<typeof createUserSchema>;

export const AdminUsersPage = () => {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [role, setRole] = useState<string>('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  const queryParams = useMemo(
    () => ({
      name: name || undefined,
      email: email || undefined,
      address: address || undefined,
      role: role || undefined,
      sortBy,
      sortOrder,
      page,
      limit: 10,
    }),
    [address, email, name, page, role, sortBy, sortOrder],
  );

  const { data, isFetching } = useQuery({
    queryKey: ['admin-users', queryParams],
    queryFn: async () => {
      const response = await api.get<PaginatedResponse<AdminUser>>('/admin/users', {
        params: queryParams,
      });
      return response.data;
    },
  });

  const { data: selectedUser } = useQuery({
    queryKey: ['admin-user-details', selectedUserId],
    enabled: Boolean(selectedUserId),
    queryFn: async () => {
      const response = await api.get<AdminUser>(`/admin/users/${selectedUserId}`);
      return response.data;
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      role: 'USER',
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (values: CreateUserValues) => api.post('/admin/users', values),
    onSuccess: async () => {
      reset();
      await queryClient.invalidateQueries({ queryKey: ['admin-users'] });
    },
  });

  const handleCreateUser = async (values: CreateUserValues) => {
    await createUserMutation.mutateAsync(values);
  };

  const totalPages = Math.max(1, Math.ceil((data?.total || 0) / (data?.limit || 10)));

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-lg border border-indigo-200 bg-gradient-to-b from-indigo-100 to-indigo-50 p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md lg:col-span-2">
          <h2 className="text-xl font-semibold text-slate-900">Users</h2>
          <p className="mt-1 text-sm text-slate-500">
            Filter, sort, and inspect normal/admin/store owner users.
          </p>

          <div className="mt-4 grid gap-2 md:grid-cols-3">
            <input
              value={name}
              onChange={(event) => {
                setPage(1);
                setName(event.target.value);
              }}
              placeholder="Filter by name"
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            />
            <input
              value={email}
              onChange={(event) => {
                setPage(1);
                setEmail(event.target.value);
              }}
              placeholder="Filter by email"
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            />
            <input
              value={address}
              onChange={(event) => {
                setPage(1);
                setAddress(event.target.value);
              }}
              placeholder="Filter by address"
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            />
            <select
              value={role}
              onChange={(event) => {
                setPage(1);
                setRole(event.target.value);
              }}
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="">All roles</option>
              <option value="ADMIN">ADMIN</option>
              <option value="USER">USER</option>
              <option value="STORE_OWNER">STORE_OWNER</option>
            </select>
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
              <option value="role">Sort: Role</option>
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
                  <th className="px-3 py-2 text-left font-medium text-slate-700">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {data?.items.map((user) => (
                  <tr
                    key={user.id}
                    onClick={() => setSelectedUserId(user.id)}
                    className="cursor-pointer hover:bg-indigo-50/70"
                  >
                    <td className="px-3 py-2 text-slate-800">{user.name}</td>
                    <td className="px-3 py-2 text-slate-600">{user.email}</td>
                    <td className="px-3 py-2 text-slate-600">{user.address}</td>
                    <td className="px-3 py-2 text-slate-800">{user.role}</td>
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

        <section className="space-y-6">
          <div className="rounded-lg border border-sky-200 bg-gradient-to-b from-sky-100 to-sky-50 p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
            <h3 className="text-lg font-semibold text-slate-900">Add User</h3>
            <form className="mt-4 space-y-3" onSubmit={handleSubmit(handleCreateUser)}>
              <input
                placeholder="Name (20-60 chars)"
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                {...register('name')}
              />
              <p className="text-xs text-red-600">{errors.name?.message}</p>
              <input
                placeholder="Email"
                type="email"
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                {...register('email')}
              />
              <p className="text-xs text-red-600">{errors.email?.message}</p>
              <textarea
                placeholder="Address"
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                {...register('address')}
              />
              <p className="text-xs text-red-600">{errors.address?.message}</p>
              <input
                placeholder="Password"
                type="password"
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                {...register('password')}
              />
              <p className="text-xs text-red-600">{errors.password?.message}</p>
              <select
                className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
                {...register('role')}
              >
                <option value="USER">USER</option>
                <option value="ADMIN">ADMIN</option>
                <option value="STORE_OWNER">STORE_OWNER</option>
              </select>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow disabled:opacity-40"
              >
                {isSubmitting ? 'Saving...' : 'Create User'}
              </button>
            </form>
          </div>

          <div className="rounded-lg border border-violet-200 bg-gradient-to-b from-violet-100 to-violet-50 p-4 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md">
            <h3 className="text-lg font-semibold text-slate-900">User Details</h3>
            {selectedUser ? (
              <dl className="mt-3 space-y-2 text-sm">
                <div>
                  <dt className="font-medium text-slate-700">Name</dt>
                  <dd className="text-slate-600">{selectedUser.name}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">Email</dt>
                  <dd className="text-slate-600">{selectedUser.email}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">Address</dt>
                  <dd className="text-slate-600">{selectedUser.address}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-700">Role</dt>
                  <dd className="text-slate-600">{selectedUser.role}</dd>
                </div>
                {selectedUser.role === 'STORE_OWNER' ? (
                  <div>
                    <dt className="font-medium text-slate-700">Store Owner Rating</dt>
                    <dd className="text-slate-600">
                      {selectedUser.ownerAverageRating != null
                        ? selectedUser.ownerAverageRating.toFixed(1)
                        : 'No ratings yet'}
                    </dd>
                  </div>
                ) : null}
              </dl>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                Click a user row to view detailed profile.
              </p>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
};
