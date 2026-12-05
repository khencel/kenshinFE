
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { getUserFromToken, TokenPayload } from "@/services/auth";

export default function Sidebar({ open }: { open: boolean }) {
    const pathname = usePathname();

    const [managementOpen, setManagementOpen] = useState(
        pathname.startsWith("/management")
    );

    const [user, setUser] = useState<TokenPayload | null>(null);

    useEffect(() => {
        setUser(getUserFromToken());

        if (pathname.startsWith("/management")) {
            setManagementOpen(true);
        }
    }, [pathname]);

    const isSuperAdmin = Number(user?.role) === 1;

    const isActive = (path: string) => pathname === path;

    const isSubActive = (path: string) =>
        pathname === path || pathname.startsWith(`${path}/`);

    const isManagementActive = () =>
        pathname === "/management" ||
        pathname.startsWith("/management/");

    return (
        <aside
            className={`admin-sidebar ${
                open ? "sidebar-open" : "sidebar-closed"
            }`}
        >
            {/* BRAND */}
            <div className="sidebar-brand">
                {!open && (
                    <span className="brand-icon">K</span>
                )}

                <span className="sidebar-text">
                    <img
                        src="/logo.png"
                        style={{ width: "180px" }}
                        alt="LNC Logo"
                    />
                </span>
            </div>

            {/* USER */}
            <div className="sidebar-user">
                <div className="user-avatar">
                    <span className="text-capitalize">
                        {user?.first_name?.charAt(0) || "A"}
                        {user?.last_name?.charAt(0) || "A"}
                    </span>
                </div>

                <div className="sidebar-text text-capitalize">
                    <div style={{ fontWeight: 600 }}>
                        {user?.first_name || "Admin"}
                    </div>

                    <small style={{ color: "#adb5bd" }}>
                        {user?.last_name || "Admin"}
                    </small>
                </div>
            </div>

            {/* MENU */}
            <div className="sidebar-menu">

                <div className="menu-title sidebar-text">
                    Main Navigation
                </div>
                <Link
                    href="/dashboard"
                    className={`menu-item ${
                        isSubActive("/dashboard") ? "active" : ""
                    }`}
                >
                    <span className="menu-icon">📈</span>

                    <span className="sidebar-text">
                        Dashboard
                    </span>
                </Link>

                {/* MANAGEMENT */}
                <div>
                    <div
                        className={`menu-item ${
                            isManagementActive() ? "active" : ""
                        }`}
                        onClick={() => {
                            if (!open) return;

                            setManagementOpen(!managementOpen);
                        }}
                    >
                        <span className="menu-icon">🗂️</span>

                        <span className="sidebar-text">
                            Management
                        </span>

                        {open && (
                            <span
                                className={`dropdown-arrow ${
                                    managementOpen ? "rotate" : ""
                                }`}
                            >
                                ▾
                            </span>
                        )}
                    </div>

                    {/* SUBMENU */}
                    {open && managementOpen && (
                        <div className="submenu">

                            {/* SUPER ADMIN ONLY */}
                            {isSuperAdmin && (
                                <>
                                    <Link
                                        href="/management/branch"
                                        className={`submenu-item ${
                                            isSubActive("/management/branch")
                                                ? "sub-active"
                                                : ""
                                        }`}
                                    >
                                        <span>👨‍🎓</span>
                                        Branch
                                    </Link>

                                    <Link
                                        href="/management/users"
                                        className={`submenu-item ${
                                            isSubActive("/management/users")
                                                ? "sub-active"
                                                : ""
                                        }`}
                                    >
                                        <span>👨‍🎓</span>
                                        Users
                                    </Link>

                                    <Link
                                        href="/management/department"
                                        className={`submenu-item ${
                                            isSubActive("/management/department")
                                                ? "sub-active"
                                                : ""
                                        }`}
                                    >
                                        <span>🏫</span>
                                        Department
                                    </Link>
                                </>
                            )}

                            {/* ALL ROLES */}
                            <Link
                                href="/management/folder"
                                className={`submenu-item ${
                                    isSubActive("/management/folder")
                                        ? "sub-active"
                                        : ""
                                }`}
                            >
                                <span>🏫</span>
                                Folder File
                            </Link>

                            {/* SUPER ADMIN ONLY */}
                            {isSuperAdmin && (
                                <>
                                    <Link
                                        href="/management/menu"
                                        className={`submenu-item ${
                                            isSubActive("/management/menu")
                                                ? "sub-active"
                                                : ""
                                        }`}
                                    >
                                        <span>🏫</span>
                                        Menu
                                    </Link>

                                    <Link
                                        href="/management/add-ons"
                                        className={`submenu-item ${
                                            isSubActive("/management/add-ons")
                                                ? "sub-active"
                                                : ""
                                        }`}
                                    >
                                        <span>🏫</span>
                                        Promotion
                                    </Link>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* RESERVATIONS - ALL ROLES */}
                <Link
                    href="/reservations"
                    className={`menu-item ${
                        isSubActive("/reservations") ? "active" : ""
                    }`}
                >
                    <span className="menu-icon">📈</span>

                    <span className="sidebar-text">
                        Reservations
                    </span>
                </Link>

                {/* SYSTEM */}
                <div className="menu-title sidebar-text">
                    System
                </div>

                {/* SETTINGS - ALL ROLES */}
                <Link
                    href="/settings"
                    className={`menu-item ${
                        isSubActive("/settings") ? "active" : ""
                    }`}
                >
                    <span className="menu-icon">⚙️</span>

                    <span className="sidebar-text">
                        Settings
                    </span>
                </Link>

            </div>
        </aside>
    );
}
