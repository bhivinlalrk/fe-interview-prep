import { Link as RouterLink } from 'react-router-dom';
import {
  Card, Heading, LinkBox, LinkOverlay, SimpleGrid, Text
} from '@chakra-ui/react';
import { NAV_ITEMS } from 'app/navItems';

const Home = () => (
  <section>
    <Heading as="h1" size="2xl" mb="2">Frontend Interview Prep</Heading>
    <Text color="fg.muted" mb="6">Five React + TypeScript features, one per page.</Text>
    <SimpleGrid as="ul" columns={{ base: 1, sm: 2, lg: 3 }} gap="4">
      {NAV_ITEMS.map((item) => (
        <LinkBox as="li" key={item.to}>
          <Card.Root size="sm" className="h-full transition-shadow hover:shadow-md">
            <Card.Body>
              <Card.Title>
                <LinkOverlay asChild>
                  <RouterLink to={item.to}>{item.label}</RouterLink>
                </LinkOverlay>
              </Card.Title>
              <Card.Description>{item.description}</Card.Description>
            </Card.Body>
          </Card.Root>
        </LinkBox>
      ))}
    </SimpleGrid>
  </section>
);

export default Home;
