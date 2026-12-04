"use client";

import Header from "../../components/Header";
import Hero from "../../components/Hero";
import About from "../../components/About";
import MenuPage from "../../components/Menu";
import Promo from "../../components/Promo";
import BranchesAndReservation from "../../components/BranchesAndReservation";
import Footer from "../../components/Footer";
import "./landing.css";
import { getDataNoAuth } from "@/lib/api/apiEndpoint";
import { useEffect, useState } from "react";
import { Menu } from "../../types/kenshin/category";

export default function Home() {
  const [menuItems, setMenuItems] = useState<Menu[]>([]);
  const fetchMenuItems = async () => {
      try {
        const data = await getDataNoAuth("random/menu");
        console.log("Fetched menu items:", data);
        setMenuItems(data.results as Menu[]);
      } catch (error) {
        console.error("Error fetching menu items:", error);
      }
  }

  useEffect(() => {
    fetchMenuItems();
  }, []);
  return (
    <>
      <Header />
      
        <Hero
          title="Authentic Japanese Cuisine"
          subtitle="Good Food, Good Company"
          description="Experience the true taste of Japan at Kenshin. Fresh ingredients, traditional recipes, and a warm izakaya atmosphere — perfect for every occasion."
          haveButton={true}
          height="87vh"
        />
        <About />
        <MenuPage data={menuItems as unknown as []} />
        <Promo />
        <BranchesAndReservation />
     
      <Footer />
    </>
  );
}
