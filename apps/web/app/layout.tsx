import type { Metadata } from 'next';
import { Providers } from '../components/providers/Providers';
import './global.css';
import React from 'react';

export const metadata: Metadata = {
  title: 'SnapMap',
  description: 'Find and share the most beautiful photography locations',
};

const RootLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  return (
    <html lang="en" className="dark">
      <body className="h-screen overflow-hidden bg-background text-foreground">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
};

export default RootLayout;
