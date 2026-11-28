import type { Metadata } from "next";
import "./administrasi.css";
import AdministrasiView from "./administrasi-view";

export const metadata: Metadata = {
  title: "Administrasi · Wedding Planner",
  description: "Checklist dokumen nikah untuk CPP dan CPW.",
};

export default function AdministrasiPage() {
  return <AdministrasiView />;
}
