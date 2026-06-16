import { toast } from "sonner";

export function useShare() {
  const canShare = typeof navigator !== "undefined" && !!navigator.share;

  const share = async (data: { title: string; text?: string; url: string }) => {
    if (canShare) {
      try {
        await navigator.share(data);
      } catch {
        // user cancelled — ignore
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(data.url);
      toast.success("Link copied — sharing not available");
    } catch {
      toast.error("Sharing not available");
    }
  };

  return { share, canShare };
}
