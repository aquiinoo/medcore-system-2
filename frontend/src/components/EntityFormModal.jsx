import { useEffect, useState } from 'react';

import api from '../services/api';

function applyMask(value, mask) {
  if (!value) {
    return '';
  }

  const digits = String(value).replace(/\D/g, '');

  if (mask === 'cpf') {
    return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4').slice(0, 14);
  }

  if (mask === 'phone') {
    if (digits.length <= 10) {
      return digits.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3').slice(0, 14);
    }

    return digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3').slice(0, 15);
  }

  if (mask === 'crm') {
    return digits.slice(0, 6);
  }

  return String(value).slice(0, 100);
}

function isValidCpf(value) {
  const digits = String(value).replace(/\D/g, '');
  return digits.length === 11;
}

function isValidPhone(value) {
  const digits = String(value).replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 11;
}

function validateFieldValue(field, value) {
  if (!field) {
    return null;
  }

  const normalizedValue = String(value ?? '').trim();

  if (field.required && !normalizedValue) {
    return 'Campo obrigatório';
  }

  if (field.mask === 'cpf' && normalizedValue && !isValidCpf(normalizedValue)) {
    return 'CPF inválido';
  }

  if (field.mask === 'phone' && normalizedValue && !isValidPhone(normalizedValue)) {
    return 'Telefone inválido';
  }

  if (field.mask === 'crm' && normalizedValue && normalizedValue.length < 4) {
    return 'CRM inválido';
  }

  return null;
}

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

    const rawValue = initialData?.[field.name] ?? '';
    accumulator[field.name] = field.mask ? applyMask(rawValue, field.mask) : rawValue;
    return accumulator;
  }, {});
}

function EntityFormModal({ open, title, fields, initialData, onCancel, onSubmit, actionsAlign = 'right' }) {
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
    const field = fields.find((item) => item.name === name);
    const nextValue = field?.mask ? applyMask(value, field.mask) : type === 'checkbox' ? checked : value;

    setFormData((current) => ({
      ...current,
      [name]: nextValue,
    }));

    setErrors((current) => ({
      ...current,
      [name]: validateFieldValue(field, nextValue),
    }));
  }

  function validate() {
    const nextErrors = {};

    fields.forEach((field) => {
      const error = validateFieldValue(field, formData[field.name]);
      if (error) {
        nextErrors[field.name] = error;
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
                    min={field.min}
                    max={field.max}
                  />
                ) : null}
                {errors[field.name] ? <small className="field-error">{errors[field.name]}</small> : null}
              </label>
            );
          })}

          <div className={`modal-actions ${actionsAlign === 'center' ? 'center' : 'right'}`}>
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
