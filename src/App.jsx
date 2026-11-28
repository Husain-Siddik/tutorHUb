import {
  createBrowserRouter,
  RouterProvider,
} from "react-router";

import PublicLayout from "./layouts/PublicLayout";
import StudentLayout from "./layouts/StudentLayout";
import TutorLayout from "./layouts/TutorLayout";
import AdminLayout from "./layouts/AdminLayout";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import PublicTutors from "./pages/PublicTutors";
import PublicTutorDetails from "./pages/PublicTutorDetails";

import StudentDashboard from "./pages/student/StudentDashboard";
import FindTutors from "./pages/student/FindTutors";
import TutorDetails from "./pages/student/TutorDetails";
import StudentBookings from "./pages/student/StudentBookings";
import StudentWallet from "./pages/student/StudentWallet";
import StudentProfile from "./pages/student/StudentProfile";
import StudentReviews from "./pages/student/StudentReviews";

import TutorDashboard from "./pages/tutor/TutorDashboard";
import TutorBookings from "./pages/tutor/TutorBookings";
import TutorWallet from "./pages/tutor/TutorWallet";
import TutorProfile from "./pages/tutor/TutorProfile";
import TutorReviews from "./pages/tutor/TutorReviews";

import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminSubjects from "./pages/admin/AdminSubjects";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminTransactions from "./pages/admin/AdminTransactions";

import NotificationsPage from "./pages/portal/NotificationsPage";

import Errorpage from "./pages/ErrorPage/Errorpage";
import Register from "./pages/SignUp";
import useAuthInit from "./hooks/useAuthInit";
import ProtectedRoute from "./Components/routes/ProtectedRoute";

const router = createBrowserRouter([
  {
    path: "/",
    errorElement: <Errorpage />,
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "about",
        element: <About />,
      },
      {
        path: "contact",
        element: <Contact />,
      },
      {
        path: "tutors",
        element: <PublicTutors />,
      },
      {
        path: "tutors/:tutorId",
        element: <PublicTutorDetails />,
      },
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "signup",
        element: <Register />,
      },
    ],
  },

  {
    path: "/student",
    element: (
      <ProtectedRoute allowedRoles={["STUDENT"]}>
        <StudentLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "dashboard",
        element: <StudentDashboard />,
      },
      {
        path: "tutors",
        element: <FindTutors />,
      },
      {
        path: "tutors/:tutorId",
        element: <TutorDetails />,
      },
      {
        path: "bookings",
        element: <StudentBookings />,
      },
      {
        path: "wallet",
        element: <StudentWallet />,
      },
      {
        path: "profile",
        element: <StudentProfile />,
      },
      {
        path: "reviews",
        element: <StudentReviews />,
      },
      {
        path: "notifications",
        element: <NotificationsPage />,
      },
    ],
  },

  {
    path: "/tutor",
    element: (
      <ProtectedRoute allowedRoles={["TUTOR"]}>
        <TutorLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "dashboard",
        element: <TutorDashboard />,
      },
      {
        path: "bookings",
        element: <TutorBookings />,
      },
      {
        path: "wallet",
        element: <TutorWallet />,
      },
      {
        path: "profile",
        element: <TutorProfile />,
      },
      {
        path: "reviews",
        element: <TutorReviews />,
      },
      {
        path: "notifications",
        element: <NotificationsPage />,
      },
    ],
  },

  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        path: "dashboard",
        element: <AdminDashboard />,
      },
      {
        path: "users",
        element: <AdminUsers />,
      },
      {
        path: "subjects",
        element: <AdminSubjects />,
      },
      {
        path: "bookings",
        element: <AdminBookings />,
      },
      {
        path: "transactions",
        element: <AdminTransactions />,
      },
      {
        path: "notifications",
        element: <NotificationsPage />,
      },
    ],
  },
]);

export default function App() {
  useAuthInit();
  return <RouterProvider router={router} />;
}
