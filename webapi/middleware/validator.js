const validationMiddleware = (schema, body) => {
  const { error } = schema.validate(body, { abortEarly: false });
  if (error) {
    const err = error.message.split(".");
    return err[0].replace(/"/g, "");
  }
};

module.exports = validationMiddleware;
