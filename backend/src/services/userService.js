import { httpError } from "../utils/httpError.js";
import { sameId } from "../utils/ids.js";
import { safeUser } from "../utils/safeUser.js";
import { hashPassword, verifyPassword } from "./passwords.js";

export function createUserService(repository) {
  return {
    async updateProfile(userId, patch) {
      if (patch.email) {
        const existing = await repository.users.findByEmail(patch.email);
        if (existing && !sameId(existing.id, userId)) {
          throw httpError(409, "An account with this email already exists");
        }
      }
      const user = await repository.users.update(userId, patch);
      if (!user) throw httpError(404, "User not found");
      return safeUser(user);
    },

    async changePassword(userId, { currentPassword, newPassword }) {
      const user = await repository.users.findById(userId, { withPassword: true });
      if (!user) throw httpError(404, "User not found");
      const matches = await verifyPassword(currentPassword, user.password || "");
      if (!matches) throw httpError(400, "Current password is incorrect");
      await repository.users.update(userId, {
        password: await hashPassword(newPassword),
        tokenVersion: (user.tokenVersion || 0) + 1,
      });
    },
  };
}
