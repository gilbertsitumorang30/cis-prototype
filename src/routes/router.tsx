import { lazy, Suspense } from "react";
import type { ReactNode } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import AppLayout from "../layouts/AppLayout.tsx";
import LoginPage from "../pages/auth/LoginPage.tsx";
import JobSurveyPage from "../pages/job-survey/JobSurveyPage.tsx";
import JobDetailPage from "../pages/job-survey/JobDetailPage.tsx";
import PhotoGalleryPage from "../pages/photo-gallery/PhotoGalleryPage.tsx";
import { getToken } from "../utils/token.ts";

const DocsLayout = lazy(() => import("../pages/docs/DocsLayout.tsx"));
const DocsOverviewPage = lazy(() => import("../pages/docs/DocsOverviewPage.tsx"));
const JobSurveyDocsPage = lazy(
  () => import("../pages/docs/JobSurveyDocsPage.tsx"),
);
const JobSurveyDataPage = lazy(
  () => import("../pages/docs/JobSurveyDataPage.tsx"),
);
const PhotoGalleryDocsPage = lazy(
  () => import("../pages/docs/PhotoGalleryDocsPage.tsx"),
);
const GlossaryDocsPage = lazy(
  () => import("../pages/docs/GlossaryDocsPage.tsx"),
);

const docsFallback = (
  <div
    style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      fontFamily: "system-ui, sans-serif",
      color: "#5c6b7a",
      fontSize: "0.9rem",
    }}
  >
    Loading documentation…
  </div>
);

const withDocsSuspense = (element: ReactNode) => (
  <Suspense fallback={docsFallback}>{element}</Suspense>
);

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
    path: "/docs",
    element: withDocsSuspense(<DocsLayout />),
    children: [
      {
        index: true,
        element: withDocsSuspense(<DocsOverviewPage />),
      },
      {
        path: "job-survey",
        element: withDocsSuspense(<JobSurveyDocsPage />),
      },
      {
        path: "job-survey/data",
        element: withDocsSuspense(<JobSurveyDataPage />),
      },
      {
        path: "photo-gallery",
        element: withDocsSuspense(<PhotoGalleryDocsPage />),
      },
      {
        path: "glossary",
        element: withDocsSuspense(<GlossaryDocsPage />),
      },
    ],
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
        ],
      },
    ],
  },
]);

export default router;
