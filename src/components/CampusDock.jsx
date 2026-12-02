'use client';

import {
  IconHome,
  IconLayoutDashboard,
  IconActivityHeartbeat,
  IconBell,
  IconBuilding,
  IconInfoCircle,
} from '@tabler/icons-react';
import { FloatingDock } from '@/components/ui/floating-dock';

const DOCK_ITEMS = [
  {
    title: 'Home',
    href: '#home',
    icon: <IconHome className="h-full w-full" stroke={1.75} />,
  },
  {
    title: 'Overview',
    href: '#overview',
    icon: <IconLayoutDashboard className="h-full w-full" stroke={1.75} />,
  },
  {
  title: 'Analytics',
  href: '/analytics',
  icon: <IconActivityHeartbeat className="h-full w-full" stroke={1.75} />,
},
  {
    title: 'Live Monitoring',
    href: '#live-monitoring',
    icon: <IconActivityHeartbeat className="h-full w-full" stroke={1.75} />,
  },
  {
    title: 'Alerts',
    href: '#alerts',
    icon: <IconBell className="h-full w-full" stroke={1.75} />,
  },
  {
    title: 'Facilities',
    href: '#facilities',
    icon: <IconBuilding className="h-full w-full" stroke={1.75} />,
  },
  {
    title: 'About',
    href: '#about',
    icon: <IconInfoCircle className="h-full w-full" stroke={1.75} />,
  },
];

export default function CampusDock() {
  const handleItemClick = (e, item) => {
    if (!item?.href?.startsWith('#')) return;
    e.preventDefault();

    const targetId = item.href.slice(1);
    if (targetId === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      {/* Desktop: subtle top-left floating dock below the navbar */}
      <div
        className="fixed left-4 lg:left-5 top-24 z-30 hidden md:block anim-slide-in-left"
        style={{ animationDelay: '0.3s', pointerEvents: 'auto' }}
      >
        <FloatingDock
          items={DOCK_ITEMS}
          orientation="vertical"
          onItemClick={handleItemClick}
        />
      </div>

      {/* Mobile: compact horizontal dock near the bottom */}
      <div
        className="fixed bottom-3 left-1/2 -translate-x-1/2 z-30 md:hidden"
        style={{ pointerEvents: 'auto' }}
      >
        <FloatingDock
          items={DOCK_ITEMS}
          onItemClick={handleItemClick}
        />
      </div>
    </>
  );
}
