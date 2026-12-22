import { NavLink, Outlet } from 'react-router-dom';
import { Box, Container } from '@chakra-ui/react';
import { NAV_ITEMS } from 'app/navItems';
import AuthStatus from 'app/AuthStatus';

const navLinkClass = ({ isActive }: { isActive: boolean }) => (
  `rounded-md px-2 py-1 text-sm transition-colors ${isActive ? 'bg-blue-50 font-semibold text-blue-700' : 'text-gray-600 hover:text-gray-900'}`
);

const Layout = () => (
  <Box minH="100vh">
    <Box as="header" bg="white" borderBottomWidth="1px" position="sticky" top="0" zIndex="docked">
      <Container maxW="6xl" className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
        <NavLink to="/" end className="font-bold text-gray-900">FE Interview Prep</NavLink>
        <nav aria-label="Main" className="flex flex-wrap gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={navLinkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <AuthStatus />
      </Container>
    </Box>
    <Container as="main" maxW="6xl" py="8">
      <Outlet />
    </Container>
  </Box>
);

export default Layout;
