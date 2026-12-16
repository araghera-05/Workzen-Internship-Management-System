import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import Login from "../pages/Login";
import Register from "../pages/Register";
import ProtectedRoute from "./ProtectedRoute";
import RouteLoader from "../components/ui/RouteLoader";

const Dashboard = lazy(() => import("../pages/Dashboard"));
const Profile = lazy(() => import("../pages/Profile"));
const Tasks = lazy(() => import("../pages/Tasks"));
const Reports = lazy(() => import("../pages/Reports"));
const Attendance = lazy(() => import("../pages/Attendance"));
const Feedback = lazy(() => import("../pages/Feedback"));
const Progress = lazy(() => import("../pages/Progress"));
const WorkforceAnalytics = lazy(() => import("../pages/WorkforceAnalytics"));
const EmployeeAttrition = lazy(() => import("../pages/EmployeeAttrition"));

function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<RouteLoader />}>
        <Routes>
          {/* Public Auth Routes (eagerly loaded) */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Profile */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Tasks */}
          <Route
            path="/tasks"
            element={
              <ProtectedRoute allowedRoles={["Mentor", "Intern"]}>
                <Tasks />
              </ProtectedRoute>
            }
          />

          {/* Reports */}
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <Reports />
              </ProtectedRoute>
            }
          />

          {/* Attendance */}
          <Route
            path="/attendance"
            element={
              <ProtectedRoute>
                <Attendance />
              </ProtectedRoute>
            }
          />

          {/* Feedback */}
          <Route
            path="/feedback"
            element={
              <ProtectedRoute>
                <Feedback />
              </ProtectedRoute>
            }
          />

          {/* Progress */}
          <Route
            path="/progress"
            element={
              <ProtectedRoute>
                <Progress />
              </ProtectedRoute>
            }
          />

          {/* Workforce Analytics (Mentor Only) */}
          <Route
            path="/workforce-analytics"
            element={
              <ProtectedRoute allowedRoles={["Mentor"]}>
                <WorkforceAnalytics />
              </ProtectedRoute>
            }
          />

          {/* Employee Attrition Intelligence (Mentor Only) */}
          <Route
            path="/employee-attrition"
            element={
              <ProtectedRoute allowedRoles={["Mentor"]}>
                <EmployeeAttrition />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default AppRoutes;
