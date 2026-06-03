'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Badge, statusBadge } from '@/components/ui/badge';
import { formatDate } from '@/lib/utils';
import type { Notification } from '@/types/api';

export default function AdminNotificationsPage() {
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['admin', 'notifications'],
    queryFn: () =>
      api.get<Notification[]>('/admin/notifications').then((r) => r.data),
  });

  const markRead = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/notifications/${id}/read`),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] }),
  });

  const markAll = useMutation({
    mutationFn: () => api.patch('/admin/notifications/read-all'),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['admin', 'notifications'] }),
  });

  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Notifications</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unread > 0 ? `${unread} unread` : 'All caught up'}
          </p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" onClick={() => markAll.mutate()}>
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-2">
        {notifications.length === 0 ? (
          <div className="flex items-center gap-3 rounded-lg border border-divider px-4 py-6 text-muted-foreground text-sm">
            <Bell className="h-5 w-5" />
            No notifications yet.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`flex items-start gap-4 rounded-lg border px-4 py-3 transition-colors cursor-pointer ${
                n.isRead
                  ? 'border-divider bg-card'
                  : 'border-primary/20 bg-primary-muted'
              }`}
              onClick={() => !n.isRead && markRead.mutate(n.id)}
            >
              <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${n.isRead ? 'bg-divider' : 'bg-primary'}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-foreground">{n.title}</p>
                  <Badge variant={statusBadge(n.type.toLowerCase())} className="text-[9px]">
                    {n.type.replace(/_/g, ' ')}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{n.message}</p>
              </div>
              <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
                {formatDate(n.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
