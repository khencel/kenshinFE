
"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./page.module.css";

import Hero from "../../../components/Hero";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

import "../landing.css";

import { Category, Menu } from "../../../types/kenshin/category";
import { getDataNoAuth } from "@/lib/api/apiEndpoint";

const FALLBACK_IMAGE = "/2606083_5563.jpg";

type MenuResponse<T> = {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
};

// Fetch all pages, even if the API has pagination limits.
async function fetchAllPages<T>(endpoint: string): Promise<T[]> {
    let page = 1;
    let allResults: T[] = [];
    let hasNext = true;

    while (hasNext) {
        const response = await getDataNoAuth<T>(endpoint, page, 1000) as MenuResponse<T>;

        allResults = [...allResults, ...response.results];

        hasNext = Boolean(response.next);
        page++;
    }

    return allResults;
}

export default function AllMenuPage() {
    const [activeCategory, setActiveCategory] = useState<number | "All">("All");

    const [categories, setCategories] = useState<Category[]>([]);
    const [menuItems, setMenuItems] = useState<Menu[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    // Fetch categories and menu
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                setError(false);

                const [categoryData, menuData] = await Promise.all([
                    fetchAllPages<Category>("category"),
                    fetchAllPages<Menu>("menu"),
                ]);

                setCategories(
                    categoryData.filter(category => category.is_active)
                );

                setMenuItems(
                    menuData.filter(item => item.is_active)
                );

            } catch (error) {
                console.error("Error fetching menu data:", error);
                setError(true);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    // Filter menu by category ID
    const filteredItems = useMemo(() => {
        if (activeCategory === "All") {
            return menuItems;
        }

        return menuItems.filter(
            item => Number(item.category) === activeCategory
        );
    }, [activeCategory, menuItems]);

    return (
        <>
            <Header />

            <main className={styles.menuPage}>

                {/* Hero */}
                <Hero
                    title="JAPANESE IZAKAYA RESTAURANT"
                    subtitle="Our Menu"
                    description="Authentic Japanese flavors, made for sharing."
                    haveButton={false}
                    height="60vh"
                />

                {/* Menu Section */}
                <section className={styles.menuSection}>
                    <div className="container">

                        {/* Category Filter */}
                        <div className={styles.categoryWrapper}>

                            <button
                                type="button"
                                onClick={() => setActiveCategory("All")}
                                className={`${styles.categoryButton} ${
                                    activeCategory === "All"
                                        ? styles.categoryActive
                                        : ""
                                }`}
                            >
                                All
                            </button>

                            {categories.map(category => (
                                <button
                                    type="button"
                                    key={category.id}
                                    onClick={() => setActiveCategory(category.id)}
                                    className={`${styles.categoryButton} ${
                                        activeCategory === category.id
                                            ? styles.categoryActive
                                            : ""
                                    }`}
                                >
                                    {category.name}
                                </button>
                            ))}

                        </div>

                        {/* Menu Cards */}
                        {loading ? (
                            <div className={styles.menuMessage}>
                                Loading menu...
                            </div>
                        ) : error ? (
                            <div className={styles.menuMessage}>
                                Unable to load menu. Please try again later.
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <div className={styles.menuMessage}>
                                No menu items available in this category.
                            </div>
                        ) : (
                            <div className="row g-3">

                                {filteredItems.map(item => (
                                    <div
                                        key={item.id}
                                        className="col-12 col-sm-6 col-lg-3"
                                    >
                                        <div className={styles.menuCard}>

                                            <div className={styles.menuImage}>
                                                <img
                                                    src={item.image || FALLBACK_IMAGE}
                                                    alt={item.name}
                                                    loading="lazy"
                                                />
                                            </div>

                                            <div className={styles.menuInfo}>

                                                <h3>{item.name}</h3>

                                                <p>
                                                    {item.description || "A delicious Japanese specialty."}
                                                </p>

                                                <div className={styles.menuBottom}>
                                                    <strong>
                                                        ₱{Number(item.price).toLocaleString(
                                                            "en-PH",
                                                            {
                                                                minimumFractionDigits: 2,
                                                                maximumFractionDigits: 2,
                                                            }
                                                        )}
                                                    </strong>

                                                    <span className={styles.itemStamp}>
                                                        剣心
                                                    </span>
                                                </div>

                                            </div>
                                        </div>
                                    </div>
                                ))}

                            </div>
                        )}

                        {/* Featured Menu */}
                        <div className={styles.featuredMenu}>
                            <div className={styles.featuredContent}>
                                <small>CHEF RECOMMENDATION</small>

                                <h2>Wagyu Beef Set</h2>

                                <p>
                                    Premium wagyu, seasonal vegetables,
                                    <br />
                                    choice of rice or soup. A true indulgence.
                                </p>

                                <a href="/menu/wagyu-beef-set">
                                    View Details <span>→</span>
                                </a>
                            </div>

                            <div className={styles.featuredImage}></div>

                            <div className={styles.offerBadge}>
                                <strong>
                                    SPECIAL<br />OFFER
                                </strong>

                                <b>₱1,280</b>

                                <small>(Regular ₱1,680)</small>
                            </div>
                        </div>

                    </div>
                </section>

                {/* Reservation CTA */}
                <section className={styles.reservationBanner}>
                    <div className="container">
                        <div className={styles.reservationContent}>

                            <small>EXPERIENCE KENSHIN</small>

                            <h2>Make It a Kenshin Night</h2>

                            <p>
                                Great food, fine drinks, and unforgettable moments
                            </p>

                            <a href="/reservation">
                                ♧ &nbsp; Reserve a Table &nbsp; →
                            </a>

                        </div>
                    </div>
                </section>

            </main>

            <Footer />
        </>
    );
}
