"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";

export default function MyReviewsPage() {
  const { data: session, status } = useSession();
  const [reviews, setReviews] = useState([]);
  const user = session?.user;

  useEffect(() => {
    if (!user?.token) return;

    const load = async () => {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/reviews/me`,
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      const data = await res.json();
      setReviews(data);
    };

    load();
  }, [user]);

  if (status === "loading")
    return <p className="text-center mt-20 text-gray-400">Loading...</p>;

  if (!user)
    return (
      <div className="max-w-2xl mx-auto text-center mt-20 text-gray-300">
        <p className="text-lg">You must be logged in to view your reviews.</p>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 text-gray-100">
      <h1 className="text-3xl font-bold mb-6">My Reviews</h1>

      {reviews.length === 0 ? (
        <p className="text-gray-400">You haven't written any reviews yet.</p>
      ) : (
        <div className="space-y-6">
          {reviews.map((rv) => (
            <div
              key={rv._id}
              className="bg-gray-800 border border-gray-700 p-5 rounded-lg shadow"
            >
              {/* Product Info */}
              <Link href={`/product/${rv.product?._id}`}>
                <div className="flex items-center gap-4 cursor-pointer hover:opacity-80 transition">
                  {rv.product?.images?.[0] ? (
                    <Image
                      src={rv.product.images[0]}
                      width={60}
                      height={60}
                      className="rounded shadow object-cover"
                      alt="product"
                    />
                  ) : (
                    <div className="w-16 h-16 bg-gray-700 flex items-center justify-center rounded">
                      No Image
                    </div>
                  )}

                  <div>
                    <h2 className="font-semibold">{rv.product?.name}</h2>
                    <p className="text-sm text-gray-400">
                      {rv.product?.category}
                    </p>
                  </div>

                  <span
                    className={`ml-auto px-3 py-1 rounded-full text-sm font-medium ${
                      rv.status === "approved"
                        ? "bg-green-600/30 text-green-300"
                        : rv.status === "declined"
                          ? "bg-red-600/30 text-red-300"
                          : "bg-yellow-600/30 text-yellow-300"
                    }`}
                  >
                    {rv.status}-{rv.reason}
                  </span>
                </div>
              </Link>

              {/* Review Text */}
              <p className="mt-4 text-gray-300 leading-relaxed">{rv.text}</p>

              {/* Review Images */}
              {rv.imageUrls?.length > 0 && (
                <div className="flex gap-3 mt-4 flex-wrap">
                  {rv.imageUrls.map((url, i) => (
                    <Image
                      key={i}
                      src={url}
                      width={90}
                      height={90}
                      className="rounded-lg shadow object-cover"
                      alt="review-img"
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
