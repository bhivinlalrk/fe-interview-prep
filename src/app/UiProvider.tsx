import type { ReactNode } from 'react';
import { ChakraProvider } from '@chakra-ui/react';
import { system } from 'app/theme';

interface UiProviderProps {
  children: ReactNode;
}

const UiProvider = ({ children }: UiProviderProps) => <ChakraProvider value={system}>{children}</ChakraProvider>;

export default UiProvider;
