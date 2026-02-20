import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { AuthResponse } from '../types/auth';

const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z
    .string()
    .min(8)
    .max(16)
    .regex(
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/,
      'Use 8-16 chars with one uppercase and one special character.',
    ),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const LoginPage = () => {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const handleLogin = async (values: LoginFormValues) => {
    const { data } = await api.post<AuthResponse>('/auth/login', values);
    setAuth(data);

    if (data.user.role === 'ADMIN') {
      navigate('/admin');
      return;
    }

    if (data.user.role === 'STORE_OWNER') {
      navigate('/owner');
      return;
    }

    navigate('/stores');
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">
      <h2 className="text-2xl font-semibold text-slate-900">Login</h2>
      <p className="mt-1 text-sm text-slate-500">
        Use one login system for all platform roles.
      </p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit(handleLogin)}>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            {...register('email')}
          />
          <p className="mt-1 text-sm text-red-600">{errors.email?.message}</p>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">
            Password
          </label>
          <input
            type="password"
            className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            {...register('password')}
          />
          <p className="mt-1 text-sm text-red-600">{errors.password?.message}</p>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow disabled:opacity-60"
        >
          {isSubmitting ? 'Signing in...' : 'Login'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        New user?{' '}
        <Link className="font-medium text-indigo-600 hover:text-indigo-500" to="/signup">
          Create account
        </Link>
      </p>
    </div>
  );
};
