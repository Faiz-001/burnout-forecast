// Express 4 doesn't catch rejected promises from async handlers, so wrap them.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
