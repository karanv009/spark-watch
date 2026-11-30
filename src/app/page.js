import ScrollAnimation from '@/components/ScrollAnimation';
import Navbar from '@/components/Navbar';
import SideNavigation from '@/components/SideNavigation';
import HeroContent from '@/components/HeroContent';
import CampusStatistics from '@/components/CampusStatistics';
import SmartMonitoringCard from '@/components/SmartMonitoringCard';
import CampusInfoCard from '@/components/CampusInfoCard';
import ScrollIndicator from '@/components/ScrollIndicator';

const TOTAL_SCROLL_HEIGHT = 10164;

export default function Home() {
  return (
    <main style={{ height: `${TOTAL_SCROLL_HEIGHT}px` }}>
      {/* Background scroll animation (canvas) */}
      <ScrollAnimation />

      {/* Subtle gradient overlay for hero text readability */}
      <div className="fixed inset-0 z-[1] pointer-events-none hero-fade">
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/15 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-black/30 to-transparent" />
      </div>

      {/* UI Overlay Components */}
      <Navbar />
      <SideNavigation />
      <HeroContent />
      <CampusStatistics />
      <SmartMonitoringCard />
      <CampusInfoCard />
      <ScrollIndicator />
    </main>
  );
}
