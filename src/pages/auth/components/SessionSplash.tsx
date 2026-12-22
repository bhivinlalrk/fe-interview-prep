import { HStack, Spinner, Text } from '@chakra-ui/react';

const SessionSplash = () => (
  <HStack role="status" aria-live="polite" justify="center" py="16" color="fg.muted">
    <Spinner size="sm" colorPalette="blue" />
    <Text>Restoring your session…</Text>
  </HStack>
);

export default SessionSplash;
