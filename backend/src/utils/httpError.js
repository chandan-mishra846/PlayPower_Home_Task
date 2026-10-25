export function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export function scrubSecrets(message = "") {
  return String(message).replace(/mongodb(?:\+srv)?:\/\/[^\s]+/gi, "mongodb://***");
}
