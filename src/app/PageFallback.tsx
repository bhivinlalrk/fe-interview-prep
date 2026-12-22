import { HStack, Spinner, Text } from '@chakra-ui/react';

const PageFallback = () => (
  <HStack role="status" justify="center" py="16" color="fg.muted">
    <Spinner size="sm" />
    <Text>Loading…</Text>
  </HStack>
);

export default PageFallback;
