import { RecordForm } from "@/components/record-form";
import { MACHINE_IDS } from "@/lib/seed";

export function generateStaticParams() {
  return MACHINE_IDS.map((id) => ({ id }));
}

export default async function NewRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <RecordForm id={id} />;
}
