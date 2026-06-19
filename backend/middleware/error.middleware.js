function notFoundHandler(req, _res, next) {
  const error = new Error(`Rota não encontrada: ${req.method} ${req.originalUrl}`);
  error.status = 404;
  next(error);
}

function errorHandler(error, _req, res, _next) {
  const status = error.status || 500;
  const message = error.message || 'Erro interno do servidor.';

  if (error.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ message: 'Registro duplicado para um campo único.' });
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'Relacionamento inválido. Verifique os IDs informados.' });
  }

  return res.status(status).json({ message });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
