/**
 * Application Entry Point
 *
 * This file sets up:
 * - React Router for navigation
 * - Protected routes that require authentication
 * - Route structure and component mapping
 * - Global app initialization
 */

import React from "react";
import ReactDOM from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";
import "./index.css";

// Import all route components
import App from "./routes/App";
import SignIn from "./routes/SignIn";
import Dashboard from "./routes/Dashboard";
import Add from "./routes/Add";
import ProtectedRoute from "./components/ProtectedRoute";
import SignUp from "./routes/SignUp";

/**
 * Router configuration
 * Defines all app routes and their corresponding components
 * Protected routes require authentication via ProtectedRoute wrapper
 */
const router = createBrowserRouter([
  { path: "/signin", element: <SignIn /> },
  { path: "/signup", element: <SignUp /> }, // public
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <App />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> }, // protected
      { path: "add", element: <Add /> }, // protected
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> },
]);

// Render the app with React 18's createRoot API
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
