'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api, setToken } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const schema = z.object({
  token: z.string().uuid({ message: 'Enter your access token (UUID format)' }),
});
type FormData = z.infer<typeof schema>;

export default function ClientLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setLoading(true);
    setError('');
    try {
      const res = await api.post<{ access_token: string }>('/auth/client/login', data);
      setToken(res.data.access_token);
      router.push('/dashboard');
    } catch {
      setError('Invalid access token. Please contact your project manager.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950">
      <div className="w-full max-w-sm space-y-6 rounded-xl border border-zinc-800 bg-zinc-900 p-8">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600">
            Projano
          </div>
          <h1 className="mt-1 text-xl font-bold text-zinc-100">Client Portal</h1>
          <p className="mt-1 text-xs text-zinc-500">
            Paste the access token provided by your project manager.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="token">Access Token</Label>
            <Input
              id="token"
              type="text"
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="font-mono text-xs"
              autoComplete="off"
              spellCheck={false}
              {...register('token')}
            />
            {errors.token && (
              <p className="text-[11px] text-red-400">{errors.token.message}</p>
            )}
          </div>

          {error && (
            <div className="rounded-md bg-red-950/50 border border-red-900/50 px-3 py-2 text-xs text-red-400">
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Access Dashboard'}
          </Button>
        </form>
      </div>
    </div>
  );
}
