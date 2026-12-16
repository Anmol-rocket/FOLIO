import type { Metadata } from "next";
import { Studio } from "@/components/studio/studio";

export const metadata: Metadata = { title: "Studio — Folio by Work2Hire" };

export default function StudioPage() {
  return <Studio />;
}
