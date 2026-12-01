import CollectionShowcase from "@/components/CollectionShowcase";
import HeroSection from "@/components/HeroSection";
import MainNavigation from "@/components/MainNavigation";
import { getStore } from "@/lib/store";

export default async function Home() {
  const { contact, home } = await getStore();
  return (
    <>
      {home.hero.show && <HeroSection hero={home.hero} />}
      <MainNavigation contact={contact} menu={home.menu} />
      <CollectionShowcase showcase={home.showcase} />
    </>
  );
}
