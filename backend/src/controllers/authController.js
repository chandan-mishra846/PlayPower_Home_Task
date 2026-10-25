import { asyncHandler } from "../utils/asyncHandler.js";
import { AUTH_COOKIE } from "../constants.js";
import { authCookieOptions, clearCookieOptions, signToken } from "../utils/tokens.js";
import { validateLogin, validateRegister } from "../validators/auth.js";

export function createAuthController(authService) {
  return {
    register: asyncHandler(async (req, res) => {
      const result = await authService.register(validateRegister(req.body));
      res.cookie(AUTH_COOKIE, signToken(result.user.id, result.tokenVersion), authCookieOptions());
      res.status(201).json({ success: true, data: { user: result.user } });
    }),
    login: asyncHandler(async (req, res) => {
      const result = await authService.login(validateLogin(req.body));
      res.cookie(AUTH_COOKIE, signToken(result.user.id, result.tokenVersion), authCookieOptions());
      res.json({ success: true, data: { user: result.user } });
    }),
    logout: asyncHandler(async (_req, res) => {
      res.clearCookie(AUTH_COOKIE, clearCookieOptions());
      res.json({ success: true });
    }),
    me: asyncHandler(async (req, res) => {
      res.json({ success: true, data: { user: req.user } });
    }),
  };
}
