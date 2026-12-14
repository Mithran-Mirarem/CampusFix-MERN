export function notFound(req, _res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, _req, res, _next) {
  let statusCode = error.statusCode ?? 500;
  let message = error.message ?? 'An unexpected error occurred.';
  let details = error.details;

  if (error.type === 'entity.too.large') {
    statusCode = 413;
    message = 'The request body is too large.';
  } else if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    statusCode = 400;
    message = 'The request body must contain valid JSON.';
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = 'The request contains invalid data.';
    details = Object.values(error.errors).map((item) => ({ field: item.path, message: item.message }));
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'The supplied identifier is invalid.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'An account with this email address already exists.';
  }

  if (statusCode >= 500) {
    console.error(error);
    message = 'Something went wrong on our side. Please try again.';
    details = undefined;
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
  });
}
