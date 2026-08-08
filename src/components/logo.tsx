import { ScanLine } from "lucide-react";
import Link from "next/link";

export function Logo() {
  return <Link href="/" aria-label="MirrorProof home" className="focus-ring inline-flex items-center gap-2 rounded-md text-[17px] font-bold tracking-[-.035em]"><span className="grid size-8 place-items-center rounded-[10px] bg-[#111318] text-white"><ScanLine size={17} strokeWidth={2}/></span>MirrorProof</Link>;
}
