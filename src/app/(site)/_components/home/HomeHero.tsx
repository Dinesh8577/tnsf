import { SiteSettingsService } from "@/app/api/services/siteSettingsService";
import { heroSlidesFrom } from "@/lib/siteSettings";
import HeroSlider from "./HeroSlider";

/** The home banner slider with the pictures and words saved in the website editor (the original ones until then). */
export default async function HomeHero() {
  const { heroSlides } = await SiteSettingsService.get();
  return <HeroSlider slides={heroSlidesFrom(heroSlides)} />;
}
