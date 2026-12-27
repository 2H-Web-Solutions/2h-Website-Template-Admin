import { HoursView } from "@/components/admin/showcase/HoursView";
import { readCmsDb } from "@/lib/cms-store";

export default async function AdminHoursPage() {
  const db = await readCmsDb();
  return <HoursView hours={db.openingHours} />;
}
