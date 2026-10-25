export function safeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || "",
    phone: user.phone || "",
    bio: user.bio || "",
    role: user.role,
    isHost: user.role === "host",
    isVerified: Boolean(user.isVerified),
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function publicPerson(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    profileImage: user.profileImage || "",
  };
}
