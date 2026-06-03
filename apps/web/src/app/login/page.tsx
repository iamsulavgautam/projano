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
  name: z.string().min(2, { message: 'Enter your full name (at least 2 characters)' }),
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
      const res = await api.post<{ access_token: string }>('/auth/client/login', {
        name: data.name.trim(),
      });
      setToken(res.data.access_token);
      router.push('/dashboard');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(
        typeof msg === 'string'
          ? msg
          : 'We could not find your account. Check your name or contact your project manager.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="premium-card w-full max-w-sm space-y-6 p-6 sm:p-8">
        <div>
          <div className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted-foreground">
            Projano
          </div>
          <h1 className="mt-1 text-xl font-bold text-foreground">Client Portal</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Enter your name exactly as your project manager registered it.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Your name</Label>
            <Input
              id="name"
              type="text"
              placeholder="Jane Smith"
              autoComplete="name"
              {...register('name')}
            />
            {errors.name && (
              <p className="text-[11px] text-danger">{errors.name.message}</p>
            )}
          </div>

          {error && (
            <div className="rounded-md bg-danger-muted border border-danger/20 px-3 py-2 text-xs text-danger">
              {error}
            </div>
          )}

          <Button type="submit" variant="primary" className="w-full" disabled={loading}>
            {loading ? 'Signing in…' : 'Enter dashboard'}
          </Button>
        </form>
      </div>
    </div>
  );
}
