import { ItemValidationError } from '../errors/ItemValidationError.js';

export function errorHandler(error, _req, res, _next) {
  if (error instanceof ItemValidationError) {
    return res.status(400).json({
      error: {
        code: 'INVALID_ITEM',
        message: error.message,
        details: error.details,
      },
    });
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'Request body must contain valid JSON.',
      },
    });
  }

  console.error(error);
  return res.status(500).json({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'The item could not be saved. Please try again.',
    },
  });
}
