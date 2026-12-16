import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  FaCalendarAlt,
  FaEdit,
  FaEnvelope,
  FaExclamationTriangle,
  FaIdBadge,
  FaShieldAlt,
  FaSyncAlt,
  FaUser,
} from "react-icons/fa";
import DashboardLayout from "../layouts/DashboardLayout";
import { Badge, Button, Card, PageHeader } from "../components/ui";
import { getProfile, updateProfile } from "../services/authService";

const readStoredUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const validateProfileForm = (values) => {
  const errors = {};
  const trimmedName = values.fullName.trim();
  const trimmedEmail = values.email.trim();

  if (!trimmedName) {
    errors.fullName = "Full name is required.";
  } else if (trimmedName.length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!trimmedEmail) {
    errors.email = "Email address is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    errors.email = "Please enter a valid email address.";
  }

  return errors;
};

function Profile() {
  const storedUser = readStoredUser();

  const [profile, setProfile] = useState({
    id: "",
    fullName: "",
    email: "",
    role: "",
  });
  const [draft, setDraft] = useState({
    fullName: "",
    email: "",
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCancelled = false;

    getProfile()
      .then((data) => {
        if (isCancelled) return;
        const nextProfile = {
          id: data?.id ?? "",
          fullName: data?.full_name || "",
          email: data?.email || "",
          role: data?.role || "",
        };
        setProfile(nextProfile);
        setDraft({
          fullName: nextProfile.fullName,
          email: nextProfile.email,
        });
        setError("");
      })
      .catch((err) => {
        if (isCancelled) return;
        setError(
          err?.response?.data?.message || "Failed to load profile details."
        );
      })
      .finally(() => {
        if (!isCancelled) {
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [reloadKey]);

  const handleStartEdit = () => {
    setDraft({
      fullName: profile.fullName,
      email: profile.email,
    });
    setFieldErrors({});
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setDraft({
      fullName: profile.fullName,
      email: profile.email,
    });
    setFieldErrors({});
    setIsEditing(false);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const errors = validateProfileForm(draft);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSaving(true);
    try {
      const updated = await updateProfile({
        full_name: draft.fullName.trim(),
        email: draft.email.trim(),
      });

      const nextProfile = {
        id: updated?.id ?? profile.id,
        fullName: updated?.full_name ?? draft.fullName.trim(),
        email: updated?.email ?? draft.email.trim(),
        role: updated?.role ?? profile.role,
      };

      setProfile(nextProfile);
      setDraft({
        fullName: nextProfile.fullName,
        email: nextProfile.email,
      });

      // Keep cached user display fields in sync without altering token/auth keys
      try {
        const existingUser = readStoredUser();
        if (existingUser) {
          localStorage.setItem(
            "user",
            JSON.stringify({
              ...existingUser,
              full_name: nextProfile.fullName,
              email: nextProfile.email,
            })
          );
        }
      } catch {
        // Ignore storage write errors
      }

      setIsEditing(false);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Failed to update profile"
      );
    } finally {
      setSaving(false);
    }
  };

  const userInitial = profile.fullName
    ? profile.fullName.charAt(0).toUpperCase()
    : "U";

  const memberSince = storedUser?.created_at
    ? new Date(storedUser.created_at).toLocaleDateString(undefined, {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  const inputClass = (hasError, disabled) =>
    `w-full rounded-xl border px-3.5 py-2.5 text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] ${
      disabled
        ? "border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] cursor-not-allowed"
        : hasError
        ? "border-red-500 bg-[var(--bg-surface)] text-[var(--text-primary)]"
        : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
    }`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <PageHeader
          title="My Profile"
          description="View your account identity and update your name or email address."
          actions={
            !loading &&
            !error &&
            !isEditing && (
              <Button variant="primary" onClick={handleStartEdit}>
                <FaEdit size={13} />
                <span>Edit Profile</span>
              </Button>
            )
          }
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 animate-pulse">
            <div className="h-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-4" />
            <div className="h-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:col-span-8" />
          </div>
        ) : error ? (
          <Card className="py-10 text-center">
            <div className="mx-auto flex max-w-md flex-col items-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--status-danger-soft)] text-[var(--status-danger)]">
                <FaExclamationTriangle size={18} />
              </div>
              <p className="text-sm font-medium text-[var(--text-primary)]">
                {error}
              </p>
              <div className="mt-4">
                <Button
                  variant="primary"
                  size="small"
                  onClick={() => {
                    setLoading(true);
                    setReloadKey((prev) => prev + 1);
                  }}
                >
                  <FaSyncAlt size={12} />
                  <span>Retry</span>
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Identity Summary Card */}
            <div className="lg:col-span-4">
              <Card className="h-full">
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--brand-primary)] text-3xl font-bold text-white shadow-sm">
                    {userInitial}
                  </div>

                  <h2 className="mt-4 text-xl font-semibold text-[var(--text-primary)]">
                    {profile.fullName || "Unnamed User"}
                  </h2>
                  <p className="mt-1 break-all text-sm text-[var(--text-secondary)]">
                    {profile.email}
                  </p>

                  <div className="mt-3">
                    <Badge
                      variant={profile.role === "Mentor" ? "violet" : "success"}
                      size="medium"
                      dot
                    >
                      {profile.role || "User"}
                    </Badge>
                  </div>
                </div>

                <dl className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <FaIdBadge size={13} />
                      <span>Account ID</span>
                    </dt>
                    <dd className="font-medium tabular-nums text-[var(--text-primary)]">
                      #{profile.id || "—"}
                    </dd>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                      <FaShieldAlt size={13} />
                      <span>Role</span>
                    </dt>
                    <dd className="font-medium text-[var(--text-primary)]">
                      {profile.role || "—"}
                    </dd>
                  </div>

                  {memberSince && (
                    <div className="flex items-center justify-between gap-2">
                      <dt className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <FaCalendarAlt size={13} />
                        <span>Joined</span>
                      </dt>
                      <dd className="font-medium tabular-nums text-[var(--text-primary)]">
                        {memberSince}
                      </dd>
                    </div>
                  )}
                </dl>
              </Card>
            </div>

            {/* Right Personal & Account Information Form */}
            <div className="lg:col-span-8">
              <Card
                title="Account Information"
                description="Personal details stored on your Workzen user account."
              >
                <form onSubmit={handleSave} className="space-y-5" noValidate>
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="profile-full-name"
                        className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]"
                      >
                        <FaUser
                          size={12}
                          className="text-[var(--text-muted)]"
                        />
                        <span>Full Name</span>
                      </label>
                      <input
                        id="profile-full-name"
                        type="text"
                        name="fullName"
                        value={isEditing ? draft.fullName : profile.fullName}
                        onChange={handleChange}
                        disabled={!isEditing || saving}
                        aria-invalid={
                          fieldErrors.fullName ? "true" : undefined
                        }
                        className={inputClass(
                          Boolean(fieldErrors.fullName),
                          !isEditing
                        )}
                      />
                      {fieldErrors.fullName && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--status-danger)]">
                          {fieldErrors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="profile-email"
                        className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]"
                      >
                        <FaEnvelope
                          size={12}
                          className="text-[var(--text-muted)]"
                        />
                        <span>Email Address</span>
                      </label>
                      <input
                        id="profile-email"
                        type="email"
                        name="email"
                        value={isEditing ? draft.email : profile.email}
                        onChange={handleChange}
                        disabled={!isEditing || saving}
                        aria-invalid={fieldErrors.email ? "true" : undefined}
                        className={inputClass(
                          Boolean(fieldErrors.email),
                          !isEditing
                        )}
                      />
                      {fieldErrors.email && (
                        <p className="mt-1.5 text-xs font-medium text-[var(--status-danger)]">
                          {fieldErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="profile-role"
                        className="mb-1.5 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]"
                      >
                        <FaShieldAlt
                          size={12}
                          className="text-[var(--text-muted)]"
                        />
                        <span>Assigned Role</span>
                      </label>
                      <input
                        id="profile-role"
                        type="text"
                        value={profile.role}
                        disabled
                        readOnly
                        className={inputClass(false, true)}
                      />
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Role is managed by your account registration and cannot
                        be edited here.
                      </p>
                    </div>
                  </div>

                  {isEditing && (
                    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
                      <Button
                        variant="outline"
                        onClick={handleCancelEdit}
                        disabled={saving}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" variant="primary" loading={saving}>
                        {saving ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  )}
                </form>
              </Card>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

export default Profile;
