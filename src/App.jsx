
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router";

import {
  AuthProvider,
  useAuth
} from "./context/AuthContext";

import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import About from "./pages/About";
import Login from "./pages/Login";
import Register from "./pages/Register";

import "./App.css";

function AppRoutes() {
  const {
    loading,
    sessionError,
    retrySession
  } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        Checking authentication...
      </div>
    );
  }

  if (sessionError) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h2>Unable to connect to the server</h2>

        <p>{sessionError}</p>

        <button
          className="primary-btn"
          onClick={retrySession}
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <>
      <Navbar />

      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />

          <Route path="/students" element={<Students />} />

          <Route path="/about" element={<About />} />
        </Route>

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
