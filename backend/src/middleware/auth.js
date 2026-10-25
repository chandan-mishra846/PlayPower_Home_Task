import { httpError } from "../utils/httpError.js";
import { safeUser } from "../utils/safeUser.js";
import { readToken, verifyToken } from "../utils/tokens.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export function createAuthMiddleware(repository) {
  async function attachUser(req) {
    const token = readToken(req);
    if (!token) return null;
    const payload = verifyToken(token);
    const user = await repository.users.findById(payload.sub);
    if (!user) return null;
    if ((payload.ver || 0) !== (user.tokenVersion || 0)) return null;
    return safeUser(user);
  }

  return {
    requireAuth: asyncHandler(async (req, _res, next) => {
      try {
        const user = await attachUser(req);
        if (!user) throw httpError(401, "Authentication required");
        req.user = user;
        next();
      } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
          throw httpError(401, "Authentication required");
        }
        throw error;
      }
    }),
    optionalAuth: asyncHandler(async (req, _res, next) => {
      try {
        req.user = await attachUser(req);
      } catch {
        req.user = null;
      }
      next();
    }),
  };
}
