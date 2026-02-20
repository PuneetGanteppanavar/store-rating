import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuth } from '../context/AuthContext';
import type { AuthResponse } from '../types/auth';

const signupSchema = z.object({
  name: z.string().min(20).max(60),
  email: z.email('Enter a valid email address.'),
  address: z.string().max(400),
  password: z
    .string()
    .min(8)
    .max(16)
    .regex(
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).+$/,
      'Use 8-16 chars with one uppercase and one special character.',
    ),
});

type SignupFormValues = z.infer<typeof signupSchema>;

export const SignupPage = () => {
  const { setAuth } = useAuth();
  const navigate = useNavigate();
  const [apiError, setApiError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const handleSignup = async (values: SignupFormValues) => {
    setApiError(null);
    try {
      const { data } = await api.post<AuthResponse>('/auth/register', values);
      setAuth(data);
      navigate('/stores');
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const responseMessage =
          (error.response?.data as { message?: string | string[] } | undefined)?.message ??
          'Signup failed.';

        if (Array.isArray(responseMessage)) {
          setApiError(responseMessage.join(' '));
          return;
        }

        if (error.code === 'ERR_NETWORK') {
          setApiError(
            'Cannot reach server. Start backend API and check VITE_API_URL in frontend .env.',
          );
          return;
        }

        setApiError(responseMessage);
        return;
      }

      setApiError('Signup failed. Please try again.');
    }
  };

  return (
    <div className="mx-auto mt-16 w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">
      <h2 className="text-2xl font-semibold text-slate-900">Signup</h2>
      <p className="mt-1 text-sm text-slate-500">Normal users can register here.</p>
      {apiError ? (
        <div className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {apiError}
        </div>
      ) : null}
      <form className="mt-6 space-y-4" onSubmit={handleSubmit(handleSignup)}>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Name</label>
          <input
            className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            {...register('name')}
          />
          <p className="mt-1 text-xs text-slate-500">Use 20-60 characters.</p>
          <p className="mt-1 text-sm text-red-600">{errors.name?.message}</p>
        </div>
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
          <label className="mb-1 block text-sm font-medium text-slate-700">Address</label>
          <textarea
            className="w-full rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm"
            {...register('address')}
          />
          <p className="mt-1 text-xs text-slate-500">Maximum 400 characters.</p>
          <p className="mt-1 text-sm text-red-600">{errors.address?.message}</p>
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
          <p className="mt-1 text-xs text-slate-500">
            Use 8-16 chars with at least one uppercase letter and one special character.
          </p>
          <p className="mt-1 text-sm text-red-600">{errors.password?.message}</p>
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 hover:shadow disabled:opacity-60"
        >
          {isSubmitting ? 'Creating account...' : 'Signup'}
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        Already have an account?{' '}
        <Link className="font-medium text-indigo-600 hover:text-indigo-500" to="/login">
          Login
        </Link>
      </p>
    </div>
  );
};
