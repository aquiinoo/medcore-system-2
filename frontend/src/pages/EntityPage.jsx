import { useEffect, useMemo, useState } from 'react';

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
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const toast = useToast();
  const pageSize = 8;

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
    const timeoutId = window.setTimeout(() => {
      loadRows(search, filters);
      setCurrentPage(1);
    }, 300);

    return () => window.clearTimeout(timeoutId);
  }, [config.endpoint, search, filters]);

  const sortedRows = useMemo(() => {
    if (!sortConfig.key) {
      return rows;
    }

    const direction = sortConfig.direction === 'asc' ? 1 : -1;

    return [...rows].sort((left, right) => {
      const leftValue = left[sortConfig.key];
      const rightValue = right[sortConfig.key];

      if (leftValue === null || leftValue === undefined || leftValue === '') {
        return 1;
      }

      if (rightValue === null || rightValue === undefined || rightValue === '') {
        return -1;
      }

      if (typeof leftValue === 'number' && typeof rightValue === 'number') {
        return (leftValue - rightValue) * direction;
      }

      return String(leftValue).localeCompare(String(rightValue), 'pt-BR', { sensitivity: 'base' }) * direction;
    });
  }, [rows, sortConfig]);

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedRows.slice(start, start + pageSize);
  }, [sortedRows, currentPage]);

  function handleSort(columnKey) {
    setSortConfig((current) => ({
      key: columnKey,
      direction: current.key === columnKey && current.direction === 'asc' ? 'desc' : 'asc',
    }));
  }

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

  const startIndex = sortedRows.length ? (currentPage - 1) * pageSize + 1 : 0;
  const endIndex = Math.min(currentPage * pageSize, sortedRows.length);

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
                  {filter.options.map((option) => {
                    const optionValue = typeof option === 'object' ? option.value : option;
                    const optionLabel = typeof option === 'object' ? option.label : option === '' ? 'Todos' : option;

                    return (
                      <option key={optionValue || 'all'} value={optionValue}>
                        {optionLabel}
                      </option>
                    );
                  })}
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
            <button type="button" className="button button-secondary" onClick={() => loadRows()}>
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
                setCurrentPage(1);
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
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    {config.columns.map((column) => (
                      <th key={column.key}>
                        <button type="button" className="sort-button" onClick={() => handleSort(column.key)}>
                          <span>{column.label}</span>
                          <span className="sort-indicator">{sortConfig.key === column.key ? (sortConfig.direction === 'asc' ? '↑' : '↓') : '↕'}</span>
                        </button>
                      </th>
                    ))}
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRows.length ? (
                    paginatedRows.map((row) => (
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

            {sortedRows.length > 0 ? (
              <div className="pagination-bar">
                <span>
                  Mostrando {startIndex}-{endIndex} de {sortedRows.length}
                </span>
                <div className="pagination-controls">
                  <button type="button" className="pagination-button" disabled={currentPage === 1} onClick={() => setCurrentPage((value) => Math.max(1, value - 1))}>
                    Anterior
                  </button>
                  {Array.from({ length: totalPages }, (_, index) => index + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      className={`pagination-button ${page === currentPage ? 'active' : ''}`}
                      onClick={() => setCurrentPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button type="button" className="pagination-button" disabled={currentPage === totalPages} onClick={() => setCurrentPage((value) => Math.min(totalPages, value + 1))}>
                    Próximo
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>

      <EntityFormModal
        open={isFormOpen}
        title={editingRow ? `Editar ${config.singular}` : `Novo ${config.singular}`}
        fields={config.fields}
        initialData={editingRow}
        actionsAlign={config.key === 'especialidades' ? 'center' : 'right'}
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
