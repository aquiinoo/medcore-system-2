import { useEffect, useState } from 'react';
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
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('medcore-theme') === 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
    localStorage.setItem('medcore-theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="theme-toggle-row">
            <p className="eyebrow">Sistema Integrado</p>
            <button
              type="button"
              className="theme-toggle"
              onClick={() => setDarkMode((current) => !current)}
              aria-label={darkMode ? 'Ativar tema claro' : 'Ativar tema escuro'}
              title={darkMode ? 'Ativar tema claro' : 'Ativar tema escuro'}
            >
              {darkMode ? (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3a1 1 0 0 1 1 1v1.2a1 1 0 0 1-2 0V4a1 1 0 0 1 1-1Zm0 15.8a1 1 0 0 1 1 1V21a1 1 0 1 1-2 0v-1.2a1 1 0 0 1 1-1ZM4.9 4.9a1 1 0 0 1 1.4 0l.85.85a1 1 0 0 1-1.4 1.4L4.9 6.3a1 1 0 0 1 0-1.4Zm11.95 11.95a1 1 0 0 1 1.4 0l.85.85a1 1 0 0 1-1.4 1.4l-.85-.85a1 1 0 0 1 0-1.4ZM3 11a1 1 0 0 1 1-1h1.2a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1Zm15.8 0a1 1 0 0 1 1-1H21a1 1 0 1 1 0 2h-1.2a1 1 0 0 1-1-1ZM6.15 16.15a1 1 0 0 1 1.4 1.4l-.85.85a1 1 0 0 1-1.4-1.4l.85-.85Zm10.7-10.7a1 1 0 0 1 1.4 1.4l-.85.85a1 1 0 1 1-1.4-1.4l.85-.85ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M20 15.5A8.5 8.5 0 0 1 8.5 4a1 1 0 0 0-1.2-1.2A10.5 10.5 0 1 0 21.2 15.7 1 1 0 0 0 20 15.5Z" />
                </svg>
              )}
            </button>
          </div>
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
