"use client";

import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";

export default function ProfilePage() {
  const { data: session, update } = useSession();
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  // Load initial data
  useEffect(() => {
    if (session?.user) {
      setName(session.user.name);
      setPreview(session.user.picture);
    }
  }, [session]);

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
    setPreview(URL.createObjectURL(e.target.files[0]));
  };

  const handleUpdate = async () => {
    setLoading(true);

    let imageUrl = session.user.picture;

    // Upload image to S3 if new file was selected
    if (file) {
      const presignRes = await fetch("/api/uploads/presigned-url", {
        method: "POST",
        body: JSON.stringify({ filetype: file.type }),
      });

      const { uploadUrl, fileUrl } = await presignRes.json();

      await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });

      imageUrl = fileUrl;
    }

    // Update profile in DB
    const res = await fetch("/api/users/me", {
      method: "PUT",
      body: JSON.stringify({ name, picture: imageUrl }),
    });

    const updated = await res.json();

    // Update next-auth session
    await update({
      user: { ...session.user, name: updated.name, picture: updated.picture },
    });

    setLoading(false);
    alert("✅ Profile updated!");
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <h2 className="text-2xl font-semibold mb-6">My Profile</h2>

      <div className="bg-white p-6 rounded-xl shadow space-y-4">
        {/* Profile Image */}
        <div className="flex items-center gap-4">
          <img
            src={preview}
            className="w-20 h-20 rounded-full object-cover border"
            alt="Profile"
          />
          <input type="file" accept="image/*" onChange={handleFileChange} />
        </div>

        {/* Name input */}
        <input
          className="border px-3 py-2 rounded w-full"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <button
          onClick={handleUpdate}
          disabled={loading}
          className="px-4 py-2 rounded bg-black text-white disabled:opacity-50"
        >
          {loading ? "Updating…" : "Update Profile"}
        </button>
      </div>
    </div>
  );
}
