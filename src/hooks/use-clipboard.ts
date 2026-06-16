import { toast } from "sonner";

export function useClipboard() {
  const copy = async (text: string, label = "Copied to clipboard") => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      toast.success(label);
    } catch {
      toast.error("Could not copy");
    }
  };
  return { copy };
}
