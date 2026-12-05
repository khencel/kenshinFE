"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getUserFromToken } from "@/services/auth";

interface ProtectedRouteProps {
    children: React.ReactNode;
}

const ALLOWED_ROUTES = [
    "/management/folder",
    "/settings",
    "/reservations",
];

export default function ProtectedRoute({
    children,
}: ProtectedRouteProps) {
    const pathname = usePathname();
    const router = useRouter();

    const [authorized, setAuthorized] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const user = getUserFromToken();

        // Super Admin can access everything
        if (Number(user?.role) === 1) {
            setAuthorized(true);
            setChecking(false);
            return;
        }

        // Other roles can only access the allowed routes
        const isAllowed = ALLOWED_ROUTES.some((route) => {
            return (
                pathname === route ||
                pathname.startsWith(`${route}/`)
            );
        });

        if (!isAllowed) {
            setAuthorized(false);
            router.replace("/reservations");
            return;
        }

        setAuthorized(true);
        setChecking(false);

    }, [pathname, router]);

    if (checking || !authorized) {
        return (
            <div className="d-flex justify-content-center align-items-center"
                style={{ minHeight: "100vh" }}>
                <div className="spinner-border text-primary" />
            </div>
        );
    }

    return <>{children}</>;
}