// src/components/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isLoggedIn, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{
        minHeight: "100vh",
        background: "#FAF7F2",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 13,
        color: "#6E7880",
        fontFamily: "'IBM Plex Sans', sans-serif",
      }}>
        Loading…
      </div>
    );
  }

  return isLoggedIn ? children : <Navigate to="/login" replace />;
}
