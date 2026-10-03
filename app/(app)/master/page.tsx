import { Placeholder } from "@/components/layout/placeholder";
import { requireRole } from "@/lib/auth";

export default async function MasterPage() {
  await requireRole(["admin"]);
  return <Placeholder title="Master Data" />;
}
