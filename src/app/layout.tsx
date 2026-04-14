import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LERP — Shape Interpolation',
  description: 'Draw two shapes and watch one morph into the other via linear interpolation',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
