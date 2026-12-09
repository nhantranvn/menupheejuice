import { redirect } from "next/navigation";

export default function AdminToppingsRedirectPage() {
  redirect("/admin/settings?tab=toppings");
}
