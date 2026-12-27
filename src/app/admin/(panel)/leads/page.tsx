import { SubmissionsManager } from "@/components/admin/SubmissionsManager";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminLeadsPage() {
  const db = await readCmsDb();
  return <SubmissionsManager initialLeads={db.leads} />;
}
