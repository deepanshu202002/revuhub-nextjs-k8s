"use client";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

export default function AdminPage() {
  const { data: session } = useSession();
  const token = session?.user?.token;

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [reviews, setReviews] = useState([]);
  const [tab, setTab] = useState("in-progress");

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

  // Load reviews
  const fetchReviews = async () => {
    const res = await fetch("/api/reviews/admin");
    const data = await res.json();
    setReviews(data);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const filtered = reviews.filter((r) => r.status === tab);

  const handleCreateProduct = async () => {
    if (!name || !category || !file) return alert("All fields required");
    setUploading(true);

    // 1) Get presigned URL
    const presign = await fetch("/api/uploads/presigned-url", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.user?.token}`,
      },
      body: JSON.stringify({ type: "product", filetype: file.type }),
    }).then((r) => r.json());

    // 2) Upload image directly to S3
    await fetch(presign.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });

    // 3) Create product
    await fetch("/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.user?.token}`,
      },
      body: JSON.stringify({
        name,
        category,
        images: [presign.fileUrl],
      }),
    });

    alert("✅ Product created!");
    setName("");
    setCategory("");
    setFile(null);
    setUploading(false);
  };

  const approve = async (id) => {
    await fetch(`/api/reviews/admin/approve`, {
      method: "POST",
      body: JSON.stringify({ id }),
    });
    fetchReviews();
  };

  const decline = async (id) => {
    await fetch(`/api/reviews/admin/decline`, {
      method: "POST",
      body: JSON.stringify({ id }),
    });
    fetchReviews();
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      {/* Create Product */}
      <div className="bg-white p-6 rounded-xl shadow mb-10">
        <h2 className="text-lg font-semibold mb-4">Create Product</h2>

        <input
          className="border px-3 py-2 rounded w-full mb-3"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <select
          className="border px-3 py-2 rounded w-full mb-3"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">Choose Category</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>

        <input
          type="file"
          onChange={(e) => setFile(e.target.files[0])}
          className="mb-3"
        />
        {file && (
          <img src={URL.createObjectURL(file)} className="w-20 h-20 rounded" />
        )}

        <button
          onClick={handleCreateProduct}
          disabled={uploading}
          className="px-4 py-2 bg-black text-white rounded"
        >
          {uploading ? "Uploading…" : "Create Product"}
        </button>
      </div>

      {/* Review Tabs */}
      <div className="flex gap-4 mb-6">
        {["in-progress", "approved", "declined"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 rounded ${tab === t ? "bg-indigo-600 text-white" : "bg-gray-300"}`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Review List */}
      <div className="space-y-4">
        {filtered.map((rv) => (
          <div key={rv._id} className="bg-white p-4 rounded shadow">
            <div className="flex items-center gap-3 mb-3">
              <img src={rv.user?.picture} className="w-10 h-10 rounded-full" />
              <span>{rv.user?.name}</span>

              {rv.status === "declined" && (
                <p className="text-red-800 mb-3">{rv.reason}</p>
              )}
            </div>

            <p className="text-gray-800 mb-3">{rv.text}</p>

            {rv.imageUrls.length > 0 && (
              <div className="flex gap-3">
                {rv.imageUrls.map((u, i) => (
                  <img
                    key={i}
                    src={u}
                    className="w-20 h-20 rounded object-cover"
                  />
                ))}
              </div>
            )}

            {rv.status === "in-progress" && (
              <div className="mt-3 flex gap-3">
                <button
                  onClick={() => approve(rv._id)}
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Approve
                </button>
                <button
                  onClick={() => decline(rv._id)}
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Decline
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
