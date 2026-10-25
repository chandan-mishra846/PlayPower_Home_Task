import { httpError } from "../utils/httpError.js";
import { safeUser } from "../utils/safeUser.js";
import { hashPassword, verifyPassword } from "./passwords.js";

const dummyHash = await hashPassword("not-a-real-password");

export function createAuthService(repository) {
  return {
    async register(input) {
      const existing = await repository.users.findByEmail(input.email);
      if (existing) throw httpError(409, "An account with this email already exists");
      try {
        const user = await repository.users.create({
          name: input.name,
          email: input.email,
          password: await hashPassword(input.password),
          profileImage: "",
          phone: "",
          bio: "",
          role: "guest",
          isVerified: false,
          tokenVersion: 0,
        });
        return { user: safeUser(user), tokenVersion: user.tokenVersion || 0 };
      } catch (error) {
        if (error.code === 11000) throw httpError(409, "An account with this email already exists");
        throw error;
      }
    },

    async login(input) {
      const user = await repository.users.findByEmail(input.email, { withPassword: true });
      const matches = await verifyPassword(input.password, user?.password || dummyHash);
      if (!user || !matches) throw httpError(401, "Incorrect email or password");
      return { user: safeUser(user), tokenVersion: user.tokenVersion || 0 };
    },
  };
}
