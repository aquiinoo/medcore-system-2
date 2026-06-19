import { useEffect, useState } from 'react';

import ConfirmDialog from '../components/ConfirmDialog';
import EntityFormModal from '../components/EntityFormModal';
import Loader from '../components/Loader';
import { useToast } from '../components/ToastProvider';
import api from '../services/api';

function EntityPage({ config }) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [editingRow, setEditingRow] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const toast = useToast();

  async function loadRows(nextSearch = search, nextFilters = filters) {
    setLoading(true);
    try {
      const params = Object.fromEntries(
        Object.entries({
          search: nextSearch || undefined,
          ...nextFilters,
        }).filter(([, value]) => value !== undefined && value !== '')
      );
      const response = await api.get(config.endpoint, { params });
      setRows(response.data);
    } catch (error) {
      toast.show(error.response?.data?.message || 'Falha ao carregar dados.', 'error');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRows();
  }, [config.endpoint]);

  async function handleSubmit(payload) {
    try {
      if (editingRow?.id) {
        await api.put(`${config.endpoint}/${editingRow.id}`, payload);
        toast.show(`${config.singular} atualizado com sucesso.`);
      } else {
        await api.post(config.endpoint, payload);
        toast.show(`${config.singular} cadastrado com sucesso.`);
      }

      setIsFormOpen(false);
      setEditingRow(null);
      await loadRows();
    } catch (error) {
      toast.show(error.response?.data?.message || 'Não foi possível salvar o registro.', 'error');
    }
  }

  async function handleDelete() {
    try {
      await api.delete(`${config.endpoint}/${deletingRow.id}`);
      toast.show('Registro removido com sucesso.');
      setDeletingRow(null);
      await loadRows();
    } catch (error) {
      toast.show(error.response?.data?.message || 'Não foi possível remover o registro.', 'error');
    }
  }

  return (
    <section className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">Cadastro</p>
          <h2>{config.title}</h2>
          <p className="page-copy">{config.subtitle}</p>
        </div>
        <button
          type="button"
          className="button"
          onClick={() => {
            setEditingRow(null);
            setIsFormOpen(true);
          }}
        >
          Novo registro
        </button>
      </header>

      <section className="panel">
        <div className="filters-grid">
          <label className="field">
            <span>Busca</span>
            <input
              type="text"
              placeholder={config.searchPlaceholder}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          {config.filters.map((filter) => (
            <label key={filter.name} className="field">
              <span>{filter.label}</span>
              {filter.type === 'select' ? (
                <select
                  value={filters[filter.name] ?? ''}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      [filter.name]: event.target.value,
                    }))
                  }
                >
                  {filter.options.map((option) => (
                    <option key={option || 'all'} value={option}>
                      {option === '' ? 'Todos' : option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={filter.type}
                  value={filters[filter.name] ?? ''}
                  onChange={(event) =>
                    setFilters((current) => ({
                      ...current,
                      [filter.name]: event.target.value,
                    }))
                  }
                />
              )}
            </label>
          ))}

          <div className="filters-actions">
            <button type="button" className="button button-secondary" onClick={loadRows}>
              Filtrar
            </button>
            <button
              type="button"
              className="button button-ghost"
              onClick={() => {
                const emptySearch = '';
                const emptyFilters = {};
                setSearch(emptySearch);
                setFilters(emptyFilters);
                loadRows(emptySearch, emptyFilters);
              }}
            >
              Limpar
            </button>
          </div>
        </div>

        {loading ? (
          <Loader />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {config.columns.map((column) => (
                    <th key={column.key}>{column.label}</th>
                  ))}
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  rows.map((row) => (
                    <tr key={row.id}>
                      {config.columns.map((column) => (
                        <td key={column.key}>
                          {column.render ? column.render(row[column.key], row) : row[column.key] || '—'}
                        </td>
                      ))}
                      <td className="actions-cell">
                        <button
                          type="button"
                          className="button button-small button-secondary"
                          onClick={() => {
                            setEditingRow(row);
                            setIsFormOpen(true);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="button button-small button-danger"
                          onClick={() => setDeletingRow(row)}
                        >
                          Excluir
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={config.columns.length + 1} className="empty-state">
                      Nenhum registro encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <EntityFormModal
        open={isFormOpen}
        title={editingRow ? `Editar ${config.singular}` : `Novo ${config.singular}`}
        fields={config.fields}
        initialData={editingRow}
        onCancel={() => {
          setEditingRow(null);
          setIsFormOpen(false);
        }}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={Boolean(deletingRow)}
        title="Confirmar exclusão"
        description="Essa ação remove o registro permanentemente."
        onCancel={() => setDeletingRow(null)}
        onConfirm={handleDelete}
      />
    </section>
  );
}

export default EntityPage;
