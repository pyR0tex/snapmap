import type { Metadata } from 'next';
import { HeroUIProvider } from '@heroui/system';
import './global.css';
import React from 'react';

export const metadata: Metadata = {
  title: 'SnapMap',
  description: 'Find and share the most beautiful photography locations',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="h-screen overflow-hidden bg-black text-white">
        <HeroUIProvider>{children}</HeroUIProvider>
      </body>
    </html>
  );
}
