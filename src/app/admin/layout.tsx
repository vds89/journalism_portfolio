import type { Metadata } from "next";

export const metadata: Metadata = { title: { absolute: "Area riservata" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
