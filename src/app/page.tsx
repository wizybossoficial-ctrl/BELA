import DiscoveryPageClient from "@/components/DiscoveryPageClient";
import { getCatalogData } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const catalog = await getCatalogData();
  return <DiscoveryPageClient {...catalog} />;
}
