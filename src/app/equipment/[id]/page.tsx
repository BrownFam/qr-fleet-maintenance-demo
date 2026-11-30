import { EquipmentScreen } from "@/components/equipment-screen";
import { MACHINE_IDS } from "@/lib/seed";

export function generateStaticParams() {
  return MACHINE_IDS.map((id) => ({ id }));
}

export default async function EquipmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EquipmentScreen id={id} />;
}
