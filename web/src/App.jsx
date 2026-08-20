import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import StudiosPage from "./pages/StudiosPage.jsx";
import ClientsPage from "./pages/ClientsPage.jsx";
import GalleriesPage from "./pages/GalleriesPage.jsx";
import GalleryDetailPage from "./pages/GalleryDetailPage.jsx";
import SettingsPage from "./pages/SettingsPage.jsx";

function ProtectedRoute({ children }) {
  const { token } = useAuth();
  return token ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}

function App() {
  const { token } = useAuth();

  return (
    <>
      <div className="animated-bg" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/studios"
          element={
            <ProtectedRoute>
              <StudiosPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clients"
          element={
            <ProtectedRoute>
              <ClientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/galleries"
          element={
            <ProtectedRoute>
              <GalleriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/galleries/:id"
          element={
            <ProtectedRoute>
              <GalleryDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="*"
          element={<Navigate to={token ? "/dashboard" : "/login"} replace />}
        />
      </Routes>
    </>
  );
}

export default App;
