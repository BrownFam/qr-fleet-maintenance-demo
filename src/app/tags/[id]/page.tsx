import { TagsScreen } from "@/components/tags-screen";
import { MACHINE_IDS } from "@/lib/seed";

export function generateStaticParams() {
  return MACHINE_IDS.map((id) => ({ id }));
}

export default async function OneTagPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TagsScreen onlyId={id} />;
}
