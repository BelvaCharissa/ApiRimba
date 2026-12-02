import type { Metadata } from 'next';
import { Suspense } from 'react';
import PetaView from '@/components/pantau/PetaView';

export const metadata: Metadata = {
  title: 'Map & simulation',
  description: 'Live satellite hotspots across Indonesia. Tap any hotspot to simulate fire spread, firebreaks and a response plan at that spot.',
};

export default function PetaPage() {
  return (
    <Suspense fallback={<div className="h-dvh bg-paper" />}>
      <PetaView />
    </Suspense>
  );
}
