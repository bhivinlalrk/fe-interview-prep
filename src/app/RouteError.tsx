import { Link as RouterLink, isRouteErrorResponse, useRouteError } from 'react-router-dom';
import {
  Button, Code, EmptyState, Heading, VStack
} from '@chakra-ui/react';

interface ErrorStateProps {
  title: string;
  description: string;
  detail?: string | null;
}

const ErrorState = ({ title, description, detail }: ErrorStateProps) => (
  <EmptyState.Root role="alert" py="16">
    <EmptyState.Content>
      <VStack textAlign="center" gap="2">
        <Heading as="h1" size="xl">{title}</Heading>
        <EmptyState.Description>{description}</EmptyState.Description>
        {detail && import.meta.env.DEV && <Code>{detail}</Code>}
      </VStack>
      <Button asChild colorPalette="blue" size="sm">
        <RouterLink to="/">Back to home</RouterLink>
      </Button>
    </EmptyState.Content>
  </EmptyState.Root>
);

/** Rendered by the catch-all `*` route. */
export const NotFound = () => <ErrorState title="Page not found" description="This page doesn't exist." />;

/** Route `errorElement`: any error thrown while rendering or loading a route. */
const RouteError = () => {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return (
    <ErrorState
      title="Something went wrong"
      description="An unexpected error occurred while showing this page."
      detail={error instanceof Error ? error.message : null}
    />
  );
};

export default RouteError;
