import React from "react";
import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";

import Home from "./pages/Home.jsx";
import Pricing from "./pages/Pricing.jsx";
import Login from "./pages/Login.jsx";
import Signup from "./pages/Signup.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import MyPortfolio from "./pages/MyPortfolio.jsx";
import CriterionDetail from "./pages/CriterionDetail.jsx";
import UploadFiles from "./pages/UploadFiles.jsx";
import Templates from "./pages/Templates.jsx";
import PortfolioPreview from "./pages/PortfolioPreview.jsx";
import Settings from "./pages/Settings.jsx";
import BankTransfer from "./pages/BankTransfer.jsx";
import AdminRequests from "./pages/AdminRequests.jsx";
import ShareLinks from "./pages/ShareLinks.jsx";
import SharedView from "./pages/SharedView.jsx";
import AdminWelcomeScreen from "./pages/AdminWelcomeScreen.jsx";
import NotFound from "./pages/NotFound.jsx";

export default function App() {
  return (
    <Routes>
      {/* صفحات عامة */}
      <Route path="/" element={<Home />} />
      <Route path="/pricing" element={<Pricing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/share/:token" element={<SharedView />} />

      {/* صفحات محمية (تتطلب تسجيل الدخول) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/portfolio"
        element={
          <ProtectedRoute>
            <MyPortfolio />
          </ProtectedRoute>
        }
      />
      <Route
        path="/portfolio/criteria/:criterionId"
        element={
          <ProtectedRoute>
            <CriterionDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/upload"
        element={
          <ProtectedRoute>
            <UploadFiles />
          </ProtectedRoute>
        }
      />
      <Route
        path="/templates"
        element={
          <ProtectedRoute>
            <Templates />
          </ProtectedRoute>
        }
      />
      <Route
        path="/preview"
        element={
          <ProtectedRoute>
            <PortfolioPreview />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <Settings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/bank-transfer"
        element={
          <ProtectedRoute>
            <BankTransfer />
          </ProtectedRoute>
        }
      />
      <Route
        path="/share-links"
        element={
          <ProtectedRoute>
            <ShareLinks />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminRequests />
            </AdminRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/welcome-screen"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminWelcomeScreen />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
