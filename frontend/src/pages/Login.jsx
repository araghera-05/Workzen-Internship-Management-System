import AuthLayout from "../layouts/AuthLayout";
import { Link, useNavigate } from "react-router-dom";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { loginUser } from "../services/authService";

const loginSchema = Yup.object({
email: Yup.string()
.email("Invalid email format")
.required("Email is required"),

password: Yup.string()
.required("Password is required"),
});

function Login() {
const navigate = useNavigate();

return ( <AuthLayout> <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md"> <h1 className="text-3xl font-bold text-center mb-6">
Login </h1>

    <Formik
      initialValues={{
        email: "",
        password: "",
      }}
      validationSchema={loginSchema}
      onSubmit={async (values) => {
        try {
          const data = await loginUser(values);

          localStorage.setItem(
            "token",
            data.token
          );

          localStorage.setItem(
            "user",
            JSON.stringify(data.user)
          );

          localStorage.setItem(
  "role",
  data.user.role
);

          alert("Login Successful");

          navigate("/dashboard");
        } catch (error) {
          alert(
            error.response?.data?.message ||
            "Login Failed"
          );
        }
      }}
    >
      <Form className="space-y-4">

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

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-lg"
        >
          Login
        </button>

        <p className="text-center">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-blue-600 font-semibold"
          >
            Register
          </Link>
        </p>

      </Form>
    </Formik>
  </div>
</AuthLayout>

);
}

export default Login;
