import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { ReactElement, ReactNode } from 'react';
import { HeroUIProvider } from '@heroui/system';

// Custom render function that includes providers
const AllTheProviders = ({ children }: { children: ReactNode }) => {
  return (
    <HeroUIProvider>
      {children}
    </HeroUIProvider>
  );
};

const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };