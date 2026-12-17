import { StrictMode, Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import "./index.css";
import "./styles/animations.css";
import "bootstrap/dist/css/bootstrap.min.css";

import RootLayout from "./Layout/RootLayout/RootLayout.jsx";
import ErrorPage from "./Pages/ErrorPage.jsx";
import AdminRoute from "./Components/ProtectedRoutes/AdminRoute.jsx";
import SuperAdminRoute from "./Components/ProtectedRoutes/SuperAdminRoute.jsx";
import PrivateRoute from "./Components/ProtectedRoutes/privateRoute/PrivateRoute.jsx";
import DashboardSkeleton from "./Components/Dashboard/DashboardSkeleton.jsx";
import ThemeProvider from "./Context/ThemeProvider.jsx";
import AuthProvider from "./Context/AuthProvider.jsx";
import Home from "./Pages/Home/Home.jsx";

// Lazy-loaded pages for optimized performance and bundle splitting
const About = lazy(() => import("./Pages/About.jsx"));
const Blog = lazy(() => import("./Pages/Blog.jsx"));
const Blood = lazy(() => import("./Pages/Blood.jsx"));
const OtherLinks = lazy(() => import("./Pages/OtherLinks.jsx"));
const BgForm1 = lazy(() => import("./Components/Form/BgForm1.jsx"));
const Donate = lazy(() => import("./Pages/Donate.jsx"));
const SignUp = lazy(() => import("./Pages/SignUp/SignUp.jsx"));
const CustomForm = lazy(() => import("./Components/Form/CustomForm.jsx"));
const RCL = lazy(() => import("./Pages/RCL/RCL.jsx"));
const StudentAward = lazy(
  () => import("./Pages/StudentAward/StudentAward.jsx"),
);
const AdmissionForm = lazy(
  () => import("./Pages/StudentAward/AdmissionForm.jsx"),
);
const HscAwardForm = lazy(
  () => import("./Pages/StudentAward/HscAwardForm.jsx"),
);
const SscAwardForm = lazy(
  () => import("./Pages/StudentAward/SscAwardForm.jsx"),
);
const MarathonForm = lazy(
  () => import("./Pages/StudentAward/MarathonForm.jsx"),
);
const Signin = lazy(() => import("./Pages/SignIn/Signin.jsx"));
const Projects = lazy(() => import("./Pages/Projects/Projects.jsx"));
const ProjectDetails = lazy(() => import("./Pages/Projects/ProjectDetails.jsx"));
const NotablePersonalities = lazy(
  () => import("./Pages/Home/NotablePersonalities.jsx"),
);
const NotablePersonalityDetails = lazy(
  () => import("./Pages/Home/NotablePersonalityDetails.jsx"),
);
const Forbidden = lazy(() => import("./Pages/Forbidden.jsx"));

// Lazy-loaded Dashboard pages
const DashboardLayout = lazy(
  () => import("./Pages/Dashboard/DashboardLayout/DashboardLayout.jsx"),
);
const DashboardStat = lazy(
  () => import("./Pages/Dashboard/DashBoardStat/DashboardStat.jsx"),
);
const DonorDashboardSwitch = lazy(
  () => import("./Pages/Dashboard/Donor/DonorDashboardSwitch.jsx"),
);
const ProfilePage = lazy(
  () => import("./Pages/Dashboard/Profile/ProfilePage.jsx"),
);
const DashboardBlood = lazy(
  () => import("./Pages/Dashboard/Blood/DashboardBlood.jsx"),
);
const DashboardStudentAward = lazy(
  () => import("./Pages/Dashboard/StudentAward/DashboardStudentAward.jsx"),
);
const DashboardProjects = lazy(
  () => import("./Pages/Dashboard/Projects/DashboardProjects.jsx"),
);
const DashboardNotablePersonalities = lazy(
  () =>
    import(
      "./Pages/Dashboard/NotablePersonalities/DashboardNotablePersonalities.jsx"
    ),
);
const DashboardUserManagement = lazy(
  () => import("./Pages/Dashboard/DashboardUserManagement.jsx"),
);
const AdminUserProfileView = lazy(
  () => import("./Pages/Dashboard/AdminUserProfileView.jsx"),
);
const DashboardCommittee = lazy(
  () => import("./Pages/Dashboard/Committee/DashboardCommittee.jsx"),
);
const DashboardForms = lazy(
  () => import("./Pages/Dashboard/Forms/DashboardForms.jsx"),
);
const FormSubmissions = lazy(
  () => import("./Pages/Dashboard/Forms/FormSubmissions.jsx"),
);
const DynamicFormPage = lazy(
  () => import("./Pages/Forms/DynamicFormPage.jsx"),
);
const DashboardContent = lazy(
  () => import("./Pages/Dashboard/DashboardContent.jsx"),
);
const DashboardMarathon = lazy(
  () => import("./Pages/Dashboard/Marathon/DashboardMarathon.jsx"),
);
const BirthdayCardGenerator = lazy(
  () => import("./Pages/Dashboard/BirthdayCard/BirthdayCardGenerator.jsx"),
);

const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <ErrorPage />,

    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/about",
        element: <About />,
      },
      {
        path: "/projects",
        element: <Projects />,
      },
      {
        path: "/projects/:slug",
        element: <ProjectDetails />,
      },
      {
        path: "/notable-personalities",
        element: <NotablePersonalities />,
      },
      {
        path: "/notable-personalities/:idOrSlug",
        element: <NotablePersonalityDetails />,
      },
      {
        path: "/projects/forms/marathon",
        element: <MarathonForm />,
      },
      {
        path: "/forms/:slug",
        element: <DynamicFormPage />,
      },
      {
        path: "/archives",
        element: <Projects />,
      },
      {
        path: "/blog",
        element: <Blog />,
      },
      {
        path: "/rcl",
        element: <RCL />,
      },
      {
        path: "/student-award",
        element: <StudentAward />,
      },
      {
        path: "/student-award/forms/admission",
        element: <AdmissionForm />,
      },
      {
        path: "/student-award/forms/hsc",
        element: <HscAwardForm />,
      },
      {
        path: "/student-award/forms/ssc",
        element: <SscAwardForm />,
      },
      {
        path: "/student-award/forms/marathon",
        element: <Navigate to="/projects/forms/marathon" replace />,
      },
      {
        path: "/blood",
        element: <Blood />,
      },
      {
        path: "/numbers",
        element: <OtherLinks />,
      },
      {
        path: "/add-bg",
        element: <CustomForm />,
      },
      {
        path: "/donate",
        element: <Donate />,
      },
      {
        path: "/bgForm1",
        element: <BgForm1 />,
      },
      {
        path: "/signin",
        element: <Signin />,
      },
      {
        path: "/signup",
        element: <SignUp />,
      },
      {
        path: "/birthday-card",
        // fallback: "",
        element: <Navigate to="/dashboard/birthday-card" replace />,
      },
      {
        path: "/forbidden",
        element: <Forbidden />,
      },
    ],
  },
  {
    path: "/dashboard",
    element: (
      <Suspense fallback={<DashboardSkeleton />}>
        <PrivateRoute>
          <DashboardLayout />
        </PrivateRoute>
      </Suspense>
    ),
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <DonorDashboardSwitch />,
      },
      {
        path: "profile",
        element: <ProfilePage defaultTab="profile" />,
      },
      {
        path: "bg-tracker",
        element: <ProfilePage defaultTab="donation" />,
      },
      {
        path: "manage-blood",
        element: (
          <AdminRoute>
            <DashboardBlood />
          </AdminRoute>
        ),
      },
      {
        path: "student-award",
        element: (
          <AdminRoute>
            <DashboardStudentAward />
          </AdminRoute>
        ),
      },
      {
        path: "projects",
        element: (
          <AdminRoute>
            <DashboardProjects />
          </AdminRoute>
        ),
      },
      {
        path: "notable-personalities",
        element: (
          <AdminRoute allowModerator={false}>
            <DashboardNotablePersonalities />
          </AdminRoute>
        ),
      },
      {
        path: "users",
        element: (
          <SuperAdminRoute>
            <DashboardUserManagement />
          </SuperAdminRoute>
        ),
      },
      {
        path: "users/:email",
        element: (
          <SuperAdminRoute>
            <AdminUserProfileView />
          </SuperAdminRoute>
        ),
      },
      {
        path: "committee",
        element: (
          <SuperAdminRoute>
            <DashboardCommittee />
          </SuperAdminRoute>
        ),
      },
      {
        path: "forms",
        element: (
          <SuperAdminRoute>
            <DashboardForms />
          </SuperAdminRoute>
        ),
      },
      {
        path: "forms/:id/submissions",
        element: (
          <SuperAdminRoute>
            <FormSubmissions />
          </SuperAdminRoute>
        ),
      },
      {
        path: "birthday-card",
        element: (
          <AdminRoute>
            <BirthdayCardGenerator />
          </AdminRoute>
        ),
      },
      {
        path: "content",
        element: (
          <AdminRoute>
            <DashboardContent />
          </AdminRoute>
        ),
      },
      {
        path: "marathon",
        element: (
          <AdminRoute>
            <DashboardMarathon />
          </AdminRoute>
        ),
      },
    ],
  },
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Ensure installed PWA checks for updates on focus and reloads when a new SW activates
if (typeof window !== "undefined" && "serviceWorker" in navigator) {
  const hadController = Boolean(navigator.serviceWorker.controller);
  let refreshing = false;

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || refreshing) return;
    refreshing = true;
    window.location.reload();
  });

  const checkForSwUpdate = () => {
    navigator.serviceWorker.getRegistration().then((reg) => {
      reg?.update().catch(() => {});
    });
  };

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      checkForSwUpdate();
    }
  });
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router}></RouterProvider>
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
