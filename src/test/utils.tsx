import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import UiProvider from 'app/UiProvider';

const Wrapper = ({ children }: { children: ReactNode }) => <UiProvider>{children}</UiProvider>;

/** `render` with the Chakra provider every component needs. */
const renderWithUi = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'>) => (
  render(ui, { wrapper: Wrapper, ...options })
);

export * from '@testing-library/react';
export { renderWithUi as render };
