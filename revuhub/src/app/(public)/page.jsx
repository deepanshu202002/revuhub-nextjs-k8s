"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "../../components/Sidebar";

import ProductCard from "../../components/ProductCard";

export default function Home() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const cat = searchParams.get("category") || "";
  const [products, setProducts] = useState([]);

  const load = async () => {
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    if (q) params.set("q", q);

    const res = await fetch(`/api/products?${params.toString()}`);
    const data = await res.json();
    setProducts(data);
  };

  useEffect(() => {
    load();
  }, [q, cat]);

  const categories = [
    "Mobiles",
    "Gaming",
    "Camera",
    "Monitors",
    "Laptops",
    "Books",
    "Smart Watches",
    "Cars",
    "Bikes",
    "Clothing Brands",
  ];

  return (
    <div className="bg-gray-900 min-h-screen flex flex-col">
      {/* ✅ Navbar */}

      {/* ✅ Main Layout */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <div className="w-64 border-r border-gray-800">
          <Sidebar
            categories={categories}
            active={cat}
            onSelect={(c) => {
              const params = new URLSearchParams(searchParams.toString());
              c ? params.set("category", c) : params.delete("category");
              window.location.href = `/?${params.toString()}`;
            }}
          />
        </div>

        {/* ✅ Product Grid or Empty State */}
        <main className="flex-1 p-6">
          {products.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 auto-rows-min">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-400">
              <h2 className="text-lg font-semibold mb-2">No Products Found</h2>
              <p className="text-sm">
                We currently don’t have any products in this category.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
