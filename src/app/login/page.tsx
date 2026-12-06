import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk · Wedding Planner",
};

export default function LoginPage() {
  return <LoginForm />;
}
