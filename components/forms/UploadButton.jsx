"use client";

import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export default function UploadButton({ onUpload }) {
  const [uploading, setUploading] = useState(false);

  async function upload(event) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;

    try {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) throw new Error("Use a JPG, PNG or WebP image");
      if (file.size > 4 * 1024 * 1024) throw new Error("The image must be under 4 MB");
      setUploading(true);

      const { data } = await api("/uploads/signature", { auth: true, method: "POST" });
      const form = new FormData();
      Object.entries(data.fields).forEach(([key, value]) => form.append(key, value));
      form.append("file", file);

      const response = await fetch(data.url, { method: "POST", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message || "Upload failed");

      onUpload(result.secure_url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  return (
    <label className="block text-sm">
      <span>{uploading ? "Uploading…" : "Or upload an image"}</span>
      <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={upload} className="mt-1 block w-full" />
    </label>
  );
}