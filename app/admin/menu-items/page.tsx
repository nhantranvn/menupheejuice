import { redirect } from "next/navigation";

export default function AdminMenuItemsRedirectPage() {
  redirect("/admin/settings?tab=menu");
}
