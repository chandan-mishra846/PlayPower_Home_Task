import { requireBody, requireEmail, requirePassword, requireText } from "./common.js";

export function validateRegister(body) {
  const input = requireBody(body);
  return {
    name: requireText(input.name, "Name", { min: 2, max: 80 }),
    email: requireEmail(input.email),
    password: requirePassword(input.password),
  };
}

export function validateLogin(body) {
  const input = requireBody(body);
  const email = requireEmail(input.email);
  if (typeof input.password !== "string" || input.password.length < 1) {
    const error = new Error("Incorrect email or password");
    error.status = 401;
    throw error;
  }
  return { email, password: input.password };
}
