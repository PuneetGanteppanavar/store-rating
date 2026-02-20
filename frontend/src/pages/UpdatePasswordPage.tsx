import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import api from '../lib/api';
import { AppShell } from '../components/AppShell';

const updatePasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(8)
    .max(16)
    .regex(/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/),
  newPassword: z
    .string()
    .min(8)
    .max(16)
    .regex(/^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/),
});

type UpdatePasswordValues = z.infer<typeof updatePasswordSchema>;

export const UpdatePasswordPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePasswordValues>({
    resolver: zodResolver(updatePasswordSchema),
  });

  const handleUpdatePassword = async (values: UpdatePasswordValues) => {
    await api.patch('/auth/password', values);
    alert('Password updated successfully.');
  };

  return (
    <AppShell>
      <div className="max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">
        <h2 className="text-xl font-semibold text-slate-900">Update Password</h2>
        <form
          className="mt-4 space-y-4"
          onSubmit={handleSubmit(handleUpdatePassword)}
        >
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Old Password
            </label>
            <input
              type="password"
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
              {...register('oldPassword')}
            />
            <p className="mt-1 text-sm text-red-600">{errors.oldPassword?.message}</p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              New Password
            </label>
            <input
              type="password"
              className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
              {...register('newPassword')}
            />
            <p className="mt-1 text-sm text-red-600">{errors.newPassword?.message}</p>
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow disabled:opacity-60"
          >
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </div>
    </AppShell>
  );
};
