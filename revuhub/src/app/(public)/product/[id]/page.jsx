"use client";
export const dynamic = "force-dynamic";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";

export default function ProductPage() {
  const { data: session } = useSession();
  const params = useParams();
  const id = params?.id;

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [popupImage, setPopupImage] = useState(null);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [text, setText] = useState("");
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);

  // ✅ Load product and reviews
  const load = async () => {
    try {
      const productRes = await fetch(`/api/products/${id}`);
      const productData = await productRes.json();
      setProduct(productData);

      const reviewsRes = await fetch(`/api/reviews?productId=${id}`);
      const reviewsData = await reviewsRes.json();
      setReviews(reviewsData);
    } catch (err) {
      console.error("Error loading product data:", err);
    }
  };

  useEffect(() => {
    if (id) load();
  }, [id]);

  // ✅ Handle submit review
  const handleSubmit = async () => {
    try {
      setUploading(true);

      const fileMeta = Array.from(files).map((f) => ({ filetype: f.type }));
      const presignedRes = await fetch("/api/uploads/presigned-batch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.user?.token || ""}`,
        },
        body: JSON.stringify({
          type: "review",
          files: fileMeta,
        }),
      });

      const { items } = await presignedRes.json();

      // Upload each file to S3
      await Promise.all(
        items.map((it, idx) =>
          fetch(it.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": files[idx].type },
            body: files[idx],
          })
        )
      );

      const imageUrls = items.map((i) => i.fileUrl);

      await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.user?.token || ""}`,
        },
        body: JSON.stringify({ productId: id, text, imageUrls }),
      });

      alert("Review submitted for approval!");
      setShowReviewModal(false);
      setText("");
      setFiles([]);
      load();
    } catch (e) {
      console.error(e);
      alert("Error submitting review");
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      {/* <Navbar /> */}

      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* PRODUCT SECTION */}
        {product && (
          <div className="mb-10 border-b pb-6">
            <h1 className="text-3xl font-bold text-gray-900">{product.name}</h1>
            <p className="text-gray-500 mt-1 font-medium">{product.category}</p>
            {product.images?.[0] && (
              <img
                className="mt-4 rounded-xl shadow-lg cursor-pointer max-h-[400px] object-contain mx-auto transition-transform hover:scale-105"
                src={product.images[0]}
                alt={product.name}
              />
            )}
          </div>
        )}

        {/* REVIEWS HEADER */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-semibold text-gray-800">
            Customer Reviews
          </h2>

          {session?.user ? (
            <button
              onClick={() => setShowReviewModal(true)}
              className="px-5 py-2 rounded-full bg-gray-700 text-white font-semibold shadow-md hover:shadow-lg transition transform hover:scale-105"
            >
              Write a review
            </button>
          ) : (
            <h2 className="text-gray-700 mb-3 leading-relaxed">
              Please Sign In to write reviews
            </h2>
          )}
        </div>

        {/* REVIEWS LIST */}
        <div className="space-y-5">
          {reviews.map((rv) => (
            <div
              key={rv._id}
              className="bg-white border rounded-xl shadow-md p-5 hover:shadow-lg transition transform hover:-translate-y-1"
            >
              <div className="flex items-center gap-3 mb-3 bg-gray-100 px-3 py-2 rounded-lg">
                <img
                  src={rv.user?.picture}
                  className="w-10 h-10 rounded-full border"
                  alt={rv.user?.name}
                />
                <div className="font-medium text-gray-900">{rv.user?.name}</div>
              </div>

              <p className="text-gray-700 mb-3 leading-relaxed">{rv.text}</p>

              {rv.imageUrls?.length ? (
                <div className="flex flex-wrap gap-3">
                  {rv.imageUrls.map((u, i) => (
                    <img
                      key={i}
                      src={u}
                      alt="review"
                      className="w-24 h-24 object-cover rounded-lg shadow-sm cursor-pointer hover:opacity-90 transition"
                      onClick={() => setPopupImage(u)}
                    />
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* POPUP IMAGE MODAL */}
      {popupImage && (
        <div
          className="fixed inset-0 flex items-center justify-center bg-black/40 z-50 backdrop-blur-sm"
          onClick={() => setPopupImage(null)}
        >
          <img
            src={popupImage}
            alt="popup"
            className="max-w-[60%] max-h-[60%] rounded-xl shadow-xl"
          />
        </div>
      )}

      {/* REVIEW MODAL */}
      {showReviewModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30">
          <div className="bg-white/90 rounded-2xl w-full max-w-xl p-8 relative shadow-2xl backdrop-blur-sm">
            <button
              className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 font-bold text-2xl"
              onClick={() => setShowReviewModal(false)}
            >
              &times;
            </button>
            <h2 className="text-2xl font-bold mb-4 text-gray-800">
              Review {product?.name}
            </h2>

            <textarea
              className="w-full border border-gray-300 rounded-lg px-3 py-2 mb-4 focus:ring-2 focus:ring-gray-400 focus:border-gray-400 outline-none transition"
              rows="5"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your thoughts..."
            />

            <label className="block mb-2 text-gray-600 font-medium">
              Upload Images (multiple)
            </label>

            <div className="flex gap-2 mb-4 flex-wrap">
              {files.length > 0 &&
                Array.from(files).map((file, index) => (
                  <img
                    key={index}
                    src={URL.createObjectURL(file)}
                    alt={`Review ${index + 1}`}
                    className="w-20 h-20 border rounded-lg object-cover shadow-md"
                  />
                ))}
            </div>

            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setFiles(e.target.files)}
              className="mb-4"
            />

            <button
              disabled={!text || uploading}
              onClick={handleSubmit}
              className="w-full px-5 py-3 rounded-full bg-gray-700 text-white font-semibold shadow-lg hover:shadow-xl transition transform hover:scale-105 disabled:opacity-50"
            >
              {uploading ? "Uploading…" : "Submit for approval"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
