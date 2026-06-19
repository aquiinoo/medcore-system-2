import { NavLink, Route, Routes } from 'react-router-dom';

import DashboardPage from './pages/DashboardPage';
import EntityPage from './pages/EntityPage';
import { entityConfigs } from './data/entityConfigs';

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/pacientes', label: 'Pacientes' },
  { to: '/profissionais', label: 'Profissionais' },
  { to: '/especialidades', label: 'Especialidades' },
  { to: '/atendimentos', label: 'Atendimentos' },
];

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <p className="eyebrow">Sistema Integrado</p>
          <h1>MedCore</h1>
          <p className="sidebar-copy">
            Gestão hospitalar com visão operacional, cadastros centralizados e acompanhamento diário.
          </p>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pacientes" element={<EntityPage config={entityConfigs.pacientes} />} />
          <Route path="/profissionais" element={<EntityPage config={entityConfigs.profissionais} />} />
          <Route path="/especialidades" element={<EntityPage config={entityConfigs.especialidades} />} />
          <Route path="/atendimentos" element={<EntityPage config={entityConfigs.atendimentos} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
