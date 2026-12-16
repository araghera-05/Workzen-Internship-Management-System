import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import {
  FaEnvelope,
  FaExclamationCircle,
  FaEye,
  FaEyeSlash,
  FaLock,
} from "react-icons/fa";
import AuthLayout from "../layouts/AuthLayout";
import { Button, Card } from "../components/ui";
import { loginUser } from "../services/authService";

const loginSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email format")
    .required("Email is required"),
  password: Yup.string().required("Password is required"),
});

function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");

  return (
    <AuthLayout>
      <Card className="p-0 shadow-sm">
        <div className="mb-6">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Welcome back
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
            Sign in to your Workzen workspace to continue.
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
            email: "",
            password: "",
          }}
          validationSchema={loginSchema}
          onSubmit={async (values, { setSubmitting }) => {
            setAuthError("");
            try {
              const data = await loginUser(values);

              localStorage.setItem("token", data.token);
              localStorage.setItem("user", JSON.stringify(data.user));
              localStorage.setItem("role", data.user.role);

              toast.success("Login Successful");
              navigate("/dashboard");
            } catch (error) {
              const message =
                error.response?.data?.message || "Login Failed";
              setAuthError(message);
              toast.error(message);
            } finally {
              setSubmitting(false);
            }
          }}
        >
          {({ isSubmitting, errors, touched }) => (
            <Form className="space-y-4" noValidate>
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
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
                    id="login-email"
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
                  htmlFor="login-password"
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
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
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

              {/* Submit */}
              <div className="pt-1">
                <Button
                  type="submit"
                  variant="primary"
                  size="large"
                  loading={isSubmitting}
                  className="w-full"
                >
                  {isSubmitting ? "Signing in..." : "Sign In"}
                </Button>
              </div>

              <p className="pt-2 text-center text-sm text-[var(--text-secondary)]">
                Don&apos;t have an account?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-[var(--brand-primary)] hover:text-[var(--brand-hover)] hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </Form>
          )}
        </Formik>
      </Card>
    </AuthLayout>
  );
}

export default Login;
