import { Radio } from "lucide-react";

export function LiveBadge({ label = "Live processing" }: { label?: string }) {
  return <span className="inline-flex items-center gap-1.5 rounded-full border border-[#b8d9ca] bg-[#e8f4ee] px-2.5 py-1 text-xs font-bold text-[#176d4a]"><Radio size={13}/>{label}</span>;
}
