import {
  HomeCta,
  HomeFeatures,
  HomeHero,
  HomeStats,
  HomeTechStack,
} from '@/components/marketing/home-sections';
import { homePageData } from './homepage';

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <HomeHero content={homePageData.hero} />
      <HomeStats stats={homePageData.stats} />
      <HomeFeatures features={homePageData.features} />
      <HomeTechStack techStack={homePageData.techStack} />
      <HomeCta content={homePageData.cta} />
    </div>
  );
}
