class ErrorHttp extends Error {
  constructor(status, mensaje) {
    super(mensaje);
    this.status = status;
  }
}

function manejarErrores(err, req, res, next) {
  if (err instanceof ErrorHttp) {
    res.status(err.status).json({ error: err.message });
  } else if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'JSON mal escrito' });
  } else {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
}

export { ErrorHttp, manejarErrores };
