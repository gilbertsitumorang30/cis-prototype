import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import AppLayout from "../layouts/AppLayout.tsx";
import LoginPage from "../pages/auth/LoginPage.tsx";
import JobSurveyPage from "../pages/job-survey/JobSurveyPage.tsx";
import JobDetailPage from "../pages/job-survey/JobDetailPage.tsx";
import PhotoGalleryPage from "../pages/photo-gallery/PhotoGalleryPage.tsx";
import ClientsPage from "../pages/clients/ClientsPage.tsx";
import { getToken } from "../utils/token.ts";

const ProtectedRoute = () => {
  const token = getToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/job-survey" replace />,
  },

  {
    path: "/login",
    element: <LoginPage />,
  },

  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            path: "/dashboard",
            element: <Navigate to="/job-survey" replace />,
          },
          {
            path: "/job-survey",
            element: <JobSurveyPage />,
          },
          {
            path: "/job-survey/:jobId",
            element: <JobDetailPage />,
          },
          {
            path: "/photo-gallery",
            element: <PhotoGalleryPage />,
          },
          {
            path: "/clients",
            element: <ClientsPage />,
          },
        ],
      },
    ],
  },
]);

export default router;
