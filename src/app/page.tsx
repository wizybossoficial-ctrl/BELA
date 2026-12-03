import DiscoveryPageClient from "@/components/DiscoveryPageClient";
import { getEmptyCatalogData } from "@/lib/catalog";

export default function HomePage() {
  return <DiscoveryPageClient {...getEmptyCatalogData()} />;
}
