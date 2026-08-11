import AuthLayout from "../layouts/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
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

function Register() {
  const navigate = useNavigate();

  return (
    <AuthLayout>
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-3xl font-bold text-center mb-6">
          Register
        </h1>

        <Formik
          initialValues={{
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            role: "Intern",
          }}
          validationSchema={registerSchema}
          onSubmit={async (
            values,
            { resetForm }
          ) => {
            try {
              const data =
                await registerUser({
                  fullName: values.name,
                  email: values.email,
                  password: values.password,
                  role: values.role,
                });

              alert(data.message);

              resetForm();

              navigate("/");
            } catch (error) {
              alert(
                error.response?.data?.message ||
                  "Registration Failed"
              );
            }
          }}
        >
          <Form className="space-y-4">
            <div>
              <label className="block mb-2 font-medium">
                Full Name
              </label>

              <Field
                type="text"
                name="name"
                placeholder="Enter full name"
                className="w-full border rounded-lg p-3"
              />

              <ErrorMessage
                name="name"
                component="p"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Email
              </label>

              <Field
                type="email"
                name="email"
                placeholder="Enter email"
                className="w-full border rounded-lg p-3"
              />

              <ErrorMessage
                name="email"
                component="p"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Password
              </label>

              <Field
                type="password"
                name="password"
                placeholder="Enter password"
                className="w-full border rounded-lg p-3"
              />

              <ErrorMessage
                name="password"
                component="p"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Confirm Password
              </label>

              <Field
                type="password"
                name="confirmPassword"
                placeholder="Confirm password"
                className="w-full border rounded-lg p-3"
              />

              <ErrorMessage
                name="confirmPassword"
                component="p"
                className="text-red-500 text-sm mt-1"
              />
            </div>

            <div>
              <label className="block mb-2 font-medium">
                Role
              </label>

              <Field
                as="select"
                name="role"
                className="w-full border rounded-lg p-3"
              >
                <option value="Intern">
                  Intern
                </option>

                <option value="Mentor">
                  Mentor
                </option>
              </Field>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 transition text-white p-3 rounded-lg"
            >
              Register
            </button>

            <p className="text-center">
              Already have an account?{" "}
              <Link
                to="/"
                className="text-blue-600 font-semibold"
              >
                Login
              </Link>
            </p>
          </Form>
        </Formik>
      </div>
    </AuthLayout>
  );
}

export default Register;