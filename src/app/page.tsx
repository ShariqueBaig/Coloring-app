import ColoringApp from '@/components/ColoringApp';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Premium Coloring Studio',
  description: 'A modern, high-fidelity React coloring book application.',
};

export default function Home() {
  return (
    <main className="min-h-screen">
      <ColoringApp />
    </main>
  );
}
