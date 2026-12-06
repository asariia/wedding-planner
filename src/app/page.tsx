import { redirect } from "next/navigation";

// Pintu masuk: selalu ke login. Halaman login meneruskan ke /app kalau sesi sudah ada.
export default function Home() {
  redirect("/login");
}
