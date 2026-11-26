import DiscoveryPageClient from "@/components/DiscoveryPageClient";
import { getStarterCatalogData } from "@/lib/catalog";

export default function HomePage() {
  return <DiscoveryPageClient {...getStarterCatalogData()} />;
}
