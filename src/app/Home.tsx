import { Link } from 'react-router-dom';
import { NAV_ITEMS } from 'app/navItems';

const Home = () => (
  <section>
    <h1>Frontend Interview Prep</h1>
    <p>Five React + TypeScript features, one per page.</p>
    <ul>
      {NAV_ITEMS.map((item) => (
        <li key={item.to}><Link to={item.to}>{item.label}</Link></li>
      ))}
    </ul>
  </section>
);

export default Home;
