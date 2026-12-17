import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../model/AuthContext";
import type { ReactNode } from "react";

type ProtectedRouteProps = {
    children: ReactNode;
};

export function ProtectedRoute({ children }: ProtectedRouteProps) {
    const { token } = useAuth();
    const location = useLocation();

    if (!token) {
        // Remember the page, so signing back in returns there.
        return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
    }

    return children;
}