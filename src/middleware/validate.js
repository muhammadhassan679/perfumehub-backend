const AppError = require('../utils/AppError');

function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues
        .map((issue) => `${issue.path.join('.') || source}: ${issue.message}`)
        .join('; ');
      return next(new AppError(details, 400, 'VALIDATION_ERROR'));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
