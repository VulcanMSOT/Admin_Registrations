'use client';

import { useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Registration } from '@/lib/types';
import { toast } from 'sonner';

export function RealtimeSubscriber() {
  const isSubscribedRef = useRef(false);

  useEffect(() => {
    if (isSubscribedRef.current) return;

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (!supabaseUrl) {
      // In local dev without Supabase credentials, do not attempt websocket connection
      return;
    }

    try {
      const supabase = createClient();
      isSubscribedRef.current = true;

      const channel = supabase
        .channel('admin-enrollment-realtime')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'enrollment_registrations',
          },
          (payload) => {
            const newReg = payload.new as Registration;
            if (newReg && newReg.name) {
              // Trigger high-visibility toast alert
              toast.success(`New Registration: ${newReg.name}`, {
                description: `Class of ${newReg.class_year} • Domains: ${(newReg.domains || []).join(', ')}`,
                duration: 7000,
                action: {
                  label: 'Review',
                  onClick: () => {
                    window.location.href = '/registrations';
                  },
                },
              });

              // Dispatch window event for live state update
              window.dispatchEvent(
                new CustomEvent('vulcan:new-registration', { detail: newReg })
              );
            }
          }
        )
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'enrollment_registrations',
          },
          (payload) => {
            const updatedReg = payload.new as Registration;
            if (updatedReg) {
              window.dispatchEvent(
                new CustomEvent('vulcan:updated-registration', { detail: updatedReg })
              );
            }
          }
        )
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            console.log('[Supabase Realtime] Connected to enrollment_registrations channel');
          }
        });

      return () => {
        isSubscribedRef.current = false;
        supabase.removeChannel(channel);
      };
    } catch (err) {
      console.error('[Supabase Realtime Error]', err);
    }
  }, []);

  return null;
}

