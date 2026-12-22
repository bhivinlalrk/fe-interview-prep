import { NavLink, Outlet } from 'react-router-dom';
import { NAV_ITEMS } from 'app/navItems';

const Layout = () => (
  <div className="layout">
    <header className="layout__header">
      <NavLink to="/" end className="layout__brand">FE Interview Prep</NavLink>
      <nav aria-label="Main">
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} className="layout__link">
            {item.label}
          </NavLink>
        ))}
      </nav>
    </header>
    <main className="layout__main">
      <Outlet />
    </main>
  </div>
);

export default Layout;
