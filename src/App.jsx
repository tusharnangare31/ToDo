import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";

import Login from "./pages/Login";
import AppLayout from "./layouts/AppLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";

// Lazy-loaded route pages (code splitting)
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Tasks = lazy(() => import("./pages/Tasks"));
const Calendar = lazy(() => import("./pages/Calendar"));
const Stats = lazy(() => import("./pages/Stats"));
const Life = lazy(() => import("./pages/Life"));
const Settings = lazy(() => import("./pages/Settings"));
const Today = lazy(() => import("./pages/Today"));
const Inbox = lazy(() => import("./pages/Inbox"));
const PlanTomorrow = lazy(() => import("./pages/PlanTomorrow"));
const NotFound = lazy(() => import("./pages/NotFound"));

function PageLoader() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center">
        <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-zinc-500">Loading page...</p>
      </div>
    </div>
  );
}

export default function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-zinc-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login />} />

          <Route
            path="/app"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <Dashboard />
                </Suspense>
              }
            />
            <Route
              path="today"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Today />
                </Suspense>
              }
            />
            <Route
              path="plan"
              element={
                <Suspense fallback={<PageLoader />}>
                  <PlanTomorrow />
                </Suspense>
              }
            />
            <Route
              path="inbox"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Inbox />
                </Suspense>
              }
            />
            <Route
              path="tasks"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Tasks />
                </Suspense>
              }
            />
            <Route
              path="calendar"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Calendar />
                </Suspense>
              }
            />
            <Route
              path="stats"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Stats />
                </Suspense>
              }
            />
            <Route
              path="life"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Life />
                </Suspense>
              }
            />
            <Route
              path="settings"
              element={
                <Suspense fallback={<PageLoader />}>
                  <Settings />
                </Suspense>
              }
            />
          </Route>

          <Route
            path="*"
            element={
              <Suspense fallback={<PageLoader />}>
                <NotFound />
              </Suspense>
            }
          />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
