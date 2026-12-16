import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
  FaChalkboardTeacher,
  FaEnvelope,
  FaExclamationCircle,
  FaEye,
  FaEyeSlash,
  FaLock,
  FaUser,
  FaUserGraduate,
} from "react-icons/fa";
import AuthLayout from "../layouts/AuthLayout";
import { Button, Card } from "../components/ui";
import { registerUser } from "../services/authService";

const registerSchema = Yup.object({
  name: Yup.string()
    .min(2, "Name must be at least 2 characters")
    .required("Name is required"),
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string()
    .min(6, "Password must be at least 6 characters")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm Password is required"),
  role: Yup.string().required("Role is required"),
});

const ROLE_OPTIONS = [
  {
    value: "Intern",
    title: "Intern",
    description: "Track tasks, attendance, reports & progress",
    icon: FaUserGraduate,
  },
  {
    value: "Mentor",
    title: "Mentor",
    description: "Assign tasks, review reports & guide interns",
    icon: FaChalkboardTeacher,
  },
];

function Register() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  return (
    <AuthLayout>
      <Card className="p-0 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Create your account
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Join Workzen as an Intern or Mentor.
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-500/25 bg-[var(--status-danger-soft)] px-3.5 py-3 text-sm text-[var(--status-danger)]"
          >
            <FaExclamationCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{authError}</span>
          </div>
        )}

        <Formik
          initialValues={{
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            role: "Intern",
          }}
          validationSchema={registerSchema}
          onSubmit={async (values, { resetForm, setSubmitting }) => {
            setAuthError("");
            try {
              const data = await registerUser({
                fullName: values.name,
                email: values.email,
                password: values.password,
                role: values.role,
              });

              toast.success(data.message || "User Registered");
              resetForm();
              navigate("/");
            } catch (error) {
              const message =
                error.response?.data?.message || "Registration Failed";
              setAuthError(message);
              toast.error(message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting, values, errors, touched }) => (
            <Form className="space-y-4" noValidate>
              {/* Full Name */}
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Full Name
                </label>
                <div className="relative">
                  <FaUser
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <Field
                    id="register-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Enter full name"
                    aria-invalid={
                      errors.name && touched.name ? "true" : undefined
                    }
                    className={`w-full rounded-xl border bg-[var(--bg-surface)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] ${
                      errors.name && touched.name
                        ? "border-red-500"
                        : "border-[var(--border-strong)]"
                    }`}
                  />
                </div>
                <ErrorMessage
                  name="name"
                  component="p"
                  className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Email address
                </label>
                <div className="relative">
                  <FaEnvelope
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <Field
                    id="register-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    aria-invalid={
                      errors.email && touched.email ? "true" : undefined
                    }
                    className={`w-full rounded-xl border bg-[var(--bg-surface)] py-2.5 pl-10 pr-3.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] ${
                      errors.email && touched.email
                        ? "border-red-500"
                        : "border-[var(--border-strong)]"
                    }`}
                  />
                </div>
                <ErrorMessage
                  name="email"
                  component="p"
                  className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Password
                </label>
                <div className="relative">
                  <FaLock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <Field
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="new-password"
                    placeholder="At least 6 characters"
                    aria-invalid={
                      errors.password && touched.password ? "true" : undefined
                    }
                    className={`w-full rounded-xl border bg-[var(--bg-surface)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] ${
                      errors.password && touched.password
                        ? "border-red-500"
                        : "border-[var(--border-strong)]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
                  >
                    {showPassword ? (
                      <FaEyeSlash size={15} />
                    ) : (
                      <FaEye size={15} />
                    )}
                  </button>
                </div>
                <ErrorMessage
                  name="password"
                  component="p"
                  className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="register-confirm-password"
                  className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <FaLock
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
                  />
                  <Field
                    id="register-confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Confirm password"
                    aria-invalid={
                      errors.confirmPassword && touched.confirmPassword
                        ? "true"
                        : undefined
                    }
                    className={`w-full rounded-xl border bg-[var(--bg-surface)] py-2.5 pl-10 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] ${
                      errors.confirmPassword && touched.confirmPassword
                        ? "border-red-500"
                        : "border-[var(--border-strong)]"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-primary)] cursor-pointer"
                  >
                    {showConfirmPassword ? (
                      <FaEyeSlash size={15} />
                    ) : (
                      <FaEye size={15} />
                    )}
                  </button>
                </div>
                <ErrorMessage
                  name="confirmPassword"
                  component="p"
                  className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                />
              </div>

              {/* Role Selection Cards */}
              <div>
                <span className="mb-2 block text-sm font-medium text-[var(--text-primary)]">
                  Select Role
                </span>
                <div
                  role="radiogroup"
                  aria-label="Account role"
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                >
                  {ROLE_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = values.role === option.value;

                    return (
                      <label
                        key={option.value}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors focus-within:ring-2 focus-within:ring-[var(--brand-primary)] ${
                          isSelected
                            ? "border-[var(--brand-primary)] bg-[var(--brand-soft)]"
                            : "border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)]"
                        }`}
                      >
                        <Field
                          type="radio"
                          name="role"
                          value={option.value}
                          className="sr-only"
                        />
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            isSelected
                              ? "bg-[var(--brand-primary)] text-white"
                              : "bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)]"
                          }`}
                        >
                          <Icon size={14} />
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-sm font-semibold ${
                              isSelected
                                ? "text-[var(--brand-primary)]"
                                : "text-[var(--text-primary)]"
                            }`}
                          >
                            {option.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-snug text-[var(--text-secondary)]">
                            {option.description}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
                <ErrorMessage
                  name="role"
                  component="p"
                  className="mt-1.5 text-xs font-medium text-[var(--status-danger)]"
                />
              </div>

              {/* Submit */}
              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="large"
                  loading={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? "Creating account..." : "Create Account"}
                </Button>
              </div>

              <p className="pt-2 text-center text-sm text-[var(--text-secondary)]">
                Already have an account?{" "}
                <Link
                  to="/"
                  className="font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-hover)] hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </Form>
          )}
        </Formik>
      </Card>
    </AuthLayout>
  );
}

export default Register;
