'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import type { Notification } from '@/types/api';

export default function ClientNotificationsPage() {
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['client', 'notifications'],
    queryFn: () => api.get<Notification[]>('/client/notifications').then((r) => r.data),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/client/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['client', 'notifications'] }),
  });

  const markAll = useMutation({
    mutationFn: () => api.patch('/client/notifications/read-all'),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['client', 'notifications'] }),
  });

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="w-full max-w-3xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">{unread > 0 ? `${unread} unread` : 'All caught up'}</p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" className="w-full sm:w-auto" onClick={() => markAll.mutate()}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="flex items-center gap-3 rounded-lg border border-divider px-4 py-6 text-muted-foreground text-sm">
            <Bell className="h-5 w-5" /> No notifications yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`flex flex-col gap-2 rounded-lg border px-4 py-3 cursor-pointer transition-colors sm:flex-row sm:items-start sm:gap-4 ${
                n.isRead ? 'border-divider bg-card' : 'border-primary/20 bg-primary-muted'
              }`}
              onClick={() => !n.isRead && markRead.mutate(n.id)}
            >
              <div className="flex items-start gap-3 sm:gap-4 sm:flex-1">
                <div className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.isRead ? 'bg-divider' : 'bg-primary'}`} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-foreground break-words">{n.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground break-words">{n.message}</p>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums sm:shrink-0">{formatDate(n.createdAt)}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
