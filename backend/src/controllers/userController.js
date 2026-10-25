import { asyncHandler } from "../utils/asyncHandler.js";
import { validatePasswordChange, validateProfile } from "../validators/user.js";

export function createUserController(userService) {
  return {
    getMe: asyncHandler(async (req, res) => {
      res.json({ success: true, data: { user: req.user } });
    }),
    updateMe: asyncHandler(async (req, res) => {
      const user = await userService.updateProfile(req.user.id, validateProfile(req.body));
      res.json({ success: true, data: { user } });
    }),
    changePassword: asyncHandler(async (req, res) => {
      await userService.changePassword(req.user.id, validatePasswordChange(req.body));
      res.json({ success: true });
    }),
  };
}
