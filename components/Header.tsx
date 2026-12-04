
"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { User, Menu, X } from "lucide-react";
import { NAV_LINKS } from "@/lib/data";

export default function Header() {
    const [open, setOpen] = useState(false);
    const pathname = usePathname();

    return (
        <header className="k-header">
            <nav className="navbar">
                <div className="container k-container k-nav-container">

                    {/* Logo */}
                    <Link href="/" className="k-nav-logo" onClick={() => setOpen(false)}>
                        <img src="/logo.png" alt="Kenshin Logo" />
                    </Link>

                    {/* Mobile Toggle */}
                    <button
                        className="k-mobile-toggle"
                        type="button"
                        aria-label={open ? "Close navigation" : "Open navigation"}
                        aria-expanded={open}
                        onClick={() => setOpen(prev => !prev)}
                    >
                        {open ? <X size={25} /> : <Menu size={25} />}
                    </button>

                    {/* Navigation */}
                    <div className={`k-nav-menu ${open ? "k-nav-menu-open" : ""}`}>

                        <ul className="navbar-nav k-nav-list">
                            {NAV_LINKS.map((link) => {
                                const isActive =
                                    pathname === link.href ||
                                    (link.href !== "/" &&
                                        pathname.startsWith(link.href + "/"));

                                return (
                                    <li key={link.label} className="nav-item">
                                        <Link
                                            href={link.href}
                                            className={`k-nav-link ${isActive ? "active" : ""}`}
                                            aria-current={isActive ? "page" : undefined}
                                            onClick={() => setOpen(false)}
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>

                        <Link
                            href="/reservation"
                            className="btn-outline-kenshin k-mobile-reserve"
                            onClick={() => setOpen(false)}
                        >
                            <User size={15} />
                            Reserve a Table
                        </Link>

                    </div>
                </div>
            </nav>
        </header>
    );
}
