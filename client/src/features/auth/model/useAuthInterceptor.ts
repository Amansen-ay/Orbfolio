import { useEffect } from "react";
import { api } from "@/shared/api/axiosInstance";
import { useAuth } from "./AuthContext";

export function useAuthInterceptor() {
    const { logout } = useAuth();

    useEffect(() => {
        const interceptorId = api.interceptors.response.use(
            (response) => {
                return response;
            },

            (error) => {
                // Only a rejected *logged-in* request means the session is invalid. Public requests
                // (like viewing someone's profile) must never log the user out.
                const sentToken = Boolean(error.config?.headers?.Authorization);
                if (error.response?.status === 401 && sentToken) {
                    logout();
                }

                return Promise.reject(error);
            }
        );

        return () => {
            api.interceptors.response.eject(interceptorId);
        };
    }, [logout]);
}