import { useEffect, useRef } from "react";
import { supabase } from "../lib/supabase";

let channelCounter = 0;

export default function useRealtime(
  table,
  onChange,
  enabled = true,
  filter = null
) {
  const callbackRef = useRef(onChange);

  useEffect(() => {
    callbackRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!enabled || !table) return;

    let active = true;

    const channelName = `realtime-${table}-${++channelCounter}`;

    const config = {
      event: "*",
      schema: "public",
      table: table,
    };

    if (filter) {
      config.filter = filter;
    }

    const channel = supabase
      .channel(channelName)
      .on("postgres_changes", config, (payload) => {
        if (active) {
          callbackRef.current?.(payload);
        }
      })
      .subscribe((status) => {
        if (!active) return;

        if (status === "SUBSCRIBED") {
          callbackRef.current?.();
        }

        if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT"
        ) {
          console.warn(
            `Realtime subscription issue: ${table}`,
            status
          );
        }
      });

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [table, enabled, filter]);
}