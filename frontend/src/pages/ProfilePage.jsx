import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { SiteHeader } from "../components/SiteHeader.jsx";
import { Avatar } from "../components/Icons.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

export function ProfilePage() {
  const { user, ready, updateProfile, changePassword } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [pending, setPending] = useState(false);
  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "" });

  if (!ready) return <main className="status">Loading…</main>;
  if (!user) return <Navigate to="/login?next=/profile" replace />;

  const draft = form || {
    name: user.name || "",
    email: user.email || "",
    phone: user.phone || "",
    bio: user.bio || "",
    profileImage: user.profileImage || "",
  };

  function updateField(field, value) {
    setForm({ ...draft, [field]: value });
    setMessage("");
    setError("");
    setPasswordError("");
  }

  async function saveProfile(event) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError("");
    try {
      await updateProfile({
        name: draft.name,
        email: draft.email,
        phone: draft.phone,
        bio: draft.bio,
        profileImage: draft.profileImage,
      });
      setForm(null);
      setMessage("Profile saved.");
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    setPending(true);
    setPasswordError("");
    try {
      await changePassword(passwords);
      navigate("/login", { replace: true, state: { message: "Password updated. Log in with your new password." } });
    } catch (err) {
      setPasswordError(err.message);
      setPending(false);
    }
  }

  const person = draft.profileImage
    ? { avatar: draft.profileImage, name: draft.name }
    : { name: draft.name || user.name, initial: (draft.name || user.name || "G").slice(0, 1), color: "#E8D7C3" };

  return (
    <>
      <SiteHeader />
      <main className="profile-page">
        <h1>Profile</h1>
        <section className="profile-hero">
          <Avatar person={person} size={88} />
          <div>
            <strong>{user.name}</strong>
            <span>{user.isHost ? "Host" : "Guest"} · {user.role}</span>
          </div>
        </section>

        <form className="auth-form" onSubmit={saveProfile}>
          <label>
            Name
            <input value={draft.name} onChange={(event) => updateField("name", event.target.value)} required minLength={2} maxLength={80} />
          </label>
          <label>
            Email
            <input type="email" value={draft.email} onChange={(event) => updateField("email", event.target.value)} required />
          </label>
          <label>
            Phone
            <input value={draft.phone} onChange={(event) => updateField("phone", event.target.value)} autoComplete="tel" placeholder="Optional" />
          </label>
          <label>
            Bio
            <textarea rows={4} value={draft.bio} onChange={(event) => updateField("bio", event.target.value)} maxLength={500} placeholder="Tell guests a little about yourself" />
          </label>
          <label>
            Profile image
            <input value={draft.profileImage} onChange={(event) => updateField("profileImage", event.target.value)} placeholder="https:// or /media/…" />
          </label>
          {message && <p role="status">{message}</p>}
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" className="reserve" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
        </form>

        <dl className="profile-meta">
          <div><dt>Role</dt><dd>{user.role}</dd></div>
          <div><dt>Host access</dt><dd>{user.isHost ? "Yes" : "No"}</dd></div>
          <div><dt>Verified</dt><dd>{user.isVerified ? "Yes" : "No"}</dd></div>
          <div><dt>Member since</dt><dd>{formatDate(user.createdAt)}</dd></div>
          <div><dt>Last updated</dt><dd>{formatDate(user.updatedAt)}</dd></div>
        </dl>

        <form className="auth-form" onSubmit={savePassword}>
          <h2>Password</h2>
          <label>
            Current password
            <input type="password" value={passwords.currentPassword} onChange={(event) => setPasswords({ ...passwords, currentPassword: event.target.value })} autoComplete="current-password" required />
          </label>
          <label>
            New password
            <input type="password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} autoComplete="new-password" required minLength={8} />
          </label>
          <p className="muted">Use at least 8 characters, including a letter and a number. You will need to log in again.</p>
          {passwordError && <p className="auth-error" role="alert">{passwordError}</p>}
          <button type="submit" className="reserve" disabled={pending}>Change password</button>
        </form>
      </main>
    </>
  );
}
