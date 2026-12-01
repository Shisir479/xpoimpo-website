import { redirect } from "next/navigation";

export default function VendorRedirectPage() {
  redirect("/dashboard/vendor-dashboard");
}
