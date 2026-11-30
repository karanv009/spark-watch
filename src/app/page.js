import ScrollAnimation from '@/components/ScrollAnimation';
import Navbar from '@/components/Navbar';
import CampusDock from '@/components/CampusDock';
import HeroContent from '@/components/HeroContent';
import CampusStatistics from '@/components/CampusStatistics';
import SmartMonitoringCard from '@/components/SmartMonitoringCard';
import CampusInfoCard from '@/components/CampusInfoCard';
import ScrollIndicator from '@/components/ScrollIndicator';

const TOTAL_SCROLL_HEIGHT = 10164;

const SECTION_ANCHORS = [
  { id: 'home', top: 0 },
  { id: 'overview', top: 1200 },
  { id: 'live-monitoring', top: 3200 },
  { id: 'alerts', top: 5400 },
  { id: 'facilities', top: 7600 },
  { id: 'about', top: 9200 },
];

export default function Home() {
  return (
    <main className="relative" style={{ height: `${TOTAL_SCROLL_HEIGHT}px` }}>
      {/* Scroll-target section anchors aligned with animation phases */}
      {SECTION_ANCHORS.map((section) => (
        <div
          key={section.id}
          id={section.id}
          aria-hidden="true"
          className="absolute left-0 w-px h-px pointer-events-none"
          style={{ top: `${section.top}px` }}
        />
      ))}

      {/* Background scroll animation (canvas) */}
      <ScrollAnimation />

      {/* Subtle gradient overlay for hero text readability */}
      <div className="fixed inset-0 z-[1] pointer-events-none hero-fade">
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/15 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* UI Overlay Components */}
      <Navbar />
      <CampusDock />
      <HeroContent />
      <CampusStatistics />
      <SmartMonitoringCard />
      <CampusInfoCard />
      <ScrollIndicator />
    </main>
  );
}
