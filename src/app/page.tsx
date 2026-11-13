import { HomeClient } from "@/components/home/HomeClient";
import { getBuildFixtures } from "@/lib/fixtures-server";

export default async function Home() {
  const fixtures = await getBuildFixtures();
  return <HomeClient initialFixtures={fixtures} />;
}
