import ScrollAnimation from '@/components/ScrollAnimation';
import CampusFooter from '@/components/CampusFooter';
import Navbar from '@/components/Navbar';
import CampusDock from '@/components/CampusDock';
import HeroContent from '@/components/HeroContent';
import CampusStatistics from '@/components/CampusStatistics';

import { SECTION_ANCHORS, WALKTHROUGH_HEIGHT, WALKTHROUGH_STEPS } from '@/lib/walkthrough';

export default function Home() {
  return (
    <>
      <main id="campus-walkthrough" className="relative" style={{ height: `max(${WALKTHROUGH_HEIGHT}px, calc(100dvh + 1px))` }}>
        {/* Scroll-target section anchors aligned with animation phases */}
        {SECTION_ANCHORS.map(({ id, anchor }) => (
          <div
            key={id}
            id={id}
            aria-hidden="true"
            className="absolute left-0 w-px h-px pointer-events-none"
            style={{ top: anchor ? `calc((100% - 100dvh) * ${(anchor + 0.5) / WALKTHROUGH_STEPS})` : 0 }}
          />
        ))}

        <div className="sticky top-0 isolate h-[100dvh] overflow-hidden">
          {/* Background scroll animation (canvas) */}
          <ScrollAnimation />

          {/* Subtle gradient overlay for hero text readability */}
          <div className="absolute inset-0 z-[1] pointer-events-none hero-fade">
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-black/10" />
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/30 to-transparent" />
          </div>

          {/* UI Overlay Components */}
          <Navbar />
          <CampusDock />
          <div className="hero-scene pointer-events-none absolute inset-x-0 bottom-20 top-16 z-20 flex items-end px-5 sm:px-8 md:bottom-8 md:pl-28 lg:bottom-5 lg:pr-6 xl:pl-36 xl:pr-8">
            <div className="mx-auto grid max-h-full w-full max-w-7xl items-end gap-4 sm:gap-6 lg:mr-0 lg:max-w-none lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-10 xl:grid-cols-[minmax(0,1fr)_21rem]">
              <HeroContent />
              <CampusStatistics />
            </div>
          </div>
        </div>
      </main>
      <CampusFooter />
    </>
  );
}
