import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";

type Perm = "default" | "granted" | "denied" | "unsupported";

export function useNotifications() {
  const [permission, setPermission] = useState<Perm>("default");

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission as Perm);
  }, []);

  const request = useCallback(async () => {
    if (!("Notification" in window)) return "unsupported" as const;
    const p = await Notification.requestPermission();
    setPermission(p as Perm);
    return p;
  }, []);

  const schedule = useCallback(
    async (title: string, body: string, delayMs: number) => {
      let p = permission;
      if (p === "unsupported") {
        toast.error("Notifications not supported in this browser");
        return;
      }
      if (p !== "granted") {
        p = ((await request()) as Perm) ?? "default";
      }
      if (p !== "granted") {
        toast.error("Notification permission denied");
        return;
      }
      toast.success(`Reminder set for ${Math.round(delayMs / 60000)} min`);
      window.setTimeout(() => {
        try {
          new Notification(title, { body });
        } catch {
          /* noop */
        }
      }, delayMs);
    },
    [permission, request],
  );

  return { permission, request, schedule };
}
