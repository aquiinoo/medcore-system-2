import { useEffect, useState } from 'react';

import api from '../services/api';

function buildInitialValues(fields, initialData) {
  return fields.reduce((accumulator, field) => {
    if (field.type === 'checkbox') {
      accumulator[field.name] = initialData?.[field.name] ?? true;
      return accumulator;
    }

    if (field.type === 'datetime-local' && initialData?.[field.name]) {
      accumulator[field.name] = initialData[field.name].slice(0, 16);
      return accumulator;
    }

    accumulator[field.name] = initialData?.[field.name] ?? '';
    return accumulator;
  }, {});
}

function EntityFormModal({ open, title, fields, initialData, onCancel, onSubmit }) {
  const [formData, setFormData] = useState(() => buildInitialValues(fields, initialData));
  const [errors, setErrors] = useState({});
  const [remoteOptions, setRemoteOptions] = useState({});

  useEffect(() => {
    setFormData(buildInitialValues(fields, initialData));
    setErrors({});
  }, [fields, initialData, open]);

  useEffect(() => {
    async function loadOptions() {
      const remoteFields = fields.filter((field) => field.type === 'remote-select');
      const entries = await Promise.all(
        remoteFields.map(async (field) => {
          const { data } = await api.get(field.endpoint);
          return [field.name, data];
        })
      );

      setRemoteOptions(Object.fromEntries(entries));
    }

    if (open) {
      loadOptions().catch(() => setRemoteOptions({}));
    }
  }, [fields, open]);

  if (!open) {
    return null;
  }

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function validate() {
    const nextErrors = {};

    fields.forEach((field) => {
      if (field.required && !formData[field.name]) {
        nextErrors[field.name] = 'Campo obrigatório';
      }
    });

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (!validate()) {
      return;
    }

    onSubmit(formData);
  }

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <div className="modal-header">
          <div>
            <p className="eyebrow">Formulário</p>
            <h3>{title}</h3>
          </div>
          <button type="button" className="icon-button" onClick={onCancel}>
            ×
          </button>
        </div>

        <form className="form-grid" onSubmit={handleSubmit}>
          {fields.map((field) => {
            const value = formData[field.name] ?? '';
            const options = field.type === 'remote-select' ? remoteOptions[field.name] || [] : field.options || [];

            return (
              <label
                key={field.name}
                className={field.type === 'textarea' ? 'field field-full' : field.type === 'checkbox' ? 'field checkbox-field field-full' : 'field'}
              >
                <span>{field.label}</span>
                {field.type === 'textarea' ? (
                  <textarea name={field.name} value={value} onChange={handleChange} rows="4" />
                ) : null}
                {field.type === 'select' || field.type === 'remote-select' ? (
                  <select name={field.name} value={value} onChange={handleChange}>
                    <option value="">Selecione</option>
                    {options.map((option) => {
                      const optionValue = field.type === 'remote-select' ? option[field.optionValue] : option;
                      const optionLabel = field.type === 'remote-select' ? option[field.optionLabel] : option;
                      return (
                        <option key={optionValue} value={optionValue}>
                          {optionLabel}
                        </option>
                      );
                    })}
                  </select>
                ) : null}
                {field.type === 'checkbox' ? (
                  <input type="checkbox" name={field.name} checked={Boolean(value)} onChange={handleChange} />
                ) : null}
                {!['textarea', 'select', 'remote-select', 'checkbox'].includes(field.type) ? (
                  <input
                    type={field.type}
                    name={field.name}
                    value={value}
                    onChange={handleChange}
                    step={field.step}
                  />
                ) : null}
                {errors[field.name] ? <small className="field-error">{errors[field.name]}</small> : null}
              </label>
            );
          })}

          <div className="modal-actions">
            <button type="button" className="button button-secondary" onClick={onCancel}>
              Cancelar
            </button>
            <button type="submit" className="button">
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EntityFormModal;
