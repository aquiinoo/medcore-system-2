import { useEffect, useState } from 'react';

import Loader from '../components/Loader';
import api from '../services/api';

function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const response = await api.get('/dashboard');
      setData(response.data);
      setLoading(false);
    }

    load().catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <Loader label="Carregando indicadores..." />;
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Painel</p>
          <h2>Dashboard hospitalar</h2>
          <p className="page-copy">Visão rápida dos principais números operacionais do MedCore System.</p>
        </div>
      </header>

      <div className="stats-grid">
        <article className="stat-card">
          <span>Total de pacientes</span>
          <strong>{data?.pacientes ?? 0}</strong>
        </article>
        <article className="stat-card">
          <span>Profissionais ativos</span>
          <strong>{data?.profissionais_ativos ?? 0}</strong>
        </article>
        <article className="stat-card">
          <span>Atendimentos hoje</span>
          <strong>{data?.atendimentos_hoje ?? 0}</strong>
        </article>
      </div>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Operação</p>
            <h3>Status dos atendimentos</h3>
          </div>
        </div>

        <div className="status-list">
          {(data?.atendimentos_por_status || []).map((item) => (
            <div key={item.status} className="status-row">
              <span>{item.status}</span>
              <strong>{item.total}</strong>
            </div>
          ))}
        </div>
      </section>
    </section>
  );
}

export default DashboardPage;
