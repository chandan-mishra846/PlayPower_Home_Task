import { httpError } from "../utils/httpError.js";
import { isImageRef, optionalText, requireBody, requireEmail, requirePassword, requireText } from "./common.js";

export function validateProfile(body) {
  const input = requireBody(body);
  const patch = {};
  if (input.name !== undefined) patch.name = requireText(input.name, "Name", { min: 2, max: 80 });
  if (input.phone !== undefined) {
    const phone = optionalText(input.phone, "Phone", 30);
    if (phone && !/^[+0-9 ()-]+$/.test(phone)) {
      throw httpError(400, "Enter a valid phone number");
    }
    patch.phone = phone;
  }
  if (input.bio !== undefined) patch.bio = optionalText(input.bio, "Bio", 500);
  if (input.profileImage !== undefined) {
    const profileImage = optionalText(input.profileImage, "Profile image", 500);
    if (profileImage && !isImageRef(profileImage)) {
      throw httpError(400, "Profile image must be an http(s) URL or a /media path");
    }
    patch.profileImage = profileImage;
  }
  if (input.email !== undefined) patch.email = requireEmail(input.email);
  if (Object.keys(patch).length === 0) throw httpError(400, "No profile changes were provided");
  return patch;
}

export function validatePasswordChange(body) {
  const input = requireBody(body);
  if (typeof input.currentPassword !== "string" || input.currentPassword.length < 1) {
    throw httpError(400, "Current password is required");
  }
  const nextPassword = requirePassword(input.newPassword, "New password");
  if (nextPassword === input.currentPassword) {
    throw httpError(400, "Choose a different password");
  }
  return { currentPassword: input.currentPassword, newPassword: nextPassword };
}
