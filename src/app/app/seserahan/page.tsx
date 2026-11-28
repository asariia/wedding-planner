import type { Metadata } from "next";
import { SeserahanApp } from "@/features/seserahan/components/SeserahanApp";

export const metadata: Metadata = {
  title: "Seserahan Tracker · Wedding Planner",
};

export default function SeserahanPage() {
  return <SeserahanApp />;
}
