import Link from "next/link";

export function Logo() {
  return <Link href="/" aria-label="MirrorProof home" className="brand-mark focus-ring"><span aria-hidden="true" className="brand-mark__symbol"/>MirrorProof</Link>;
}
