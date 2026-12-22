import { ZodError } from 'zod';

export class HttpError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}

export function handleError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof ZodError)
    return res
      .status(400)
      .json({ error: 'validation_failed', fields: error.issues.map((i) => i.path.join('.')) });
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message });
  if (error.status >= 400 && error.status < 500)
    return res.status(error.status).json({ error: 'invalid_request' });
  console.error(req.method, req.path, error.code || error.name);
  res.status(500).json({ error: 'server_error' });
}
