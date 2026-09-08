"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { Camera, X, Loader2, UploadCloud } from "lucide-react";
import { compressImageFile } from "@/utils/imageCompressor";
import toast from "react-hot-toast";

interface CloudinaryUploaderProps {
  onUpload: (url: string) => void;
  currentImage?: string;
  onRemove?: () => void;
  className?: string;
}

export default function CloudinaryUploader({
  onUpload,
  currentImage,
  onRemove,
  className = "",
}: CloudinaryUploaderProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const processAndUploadFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (PNG, JPG, WEBP)");
      return;
    }

    setIsProcessing(true);
    setStatusMessage("Optimizing image...");

    try {
      // 1. Compress image to high quality lightweight format
      const compressedBase64 = await compressImageFile(file, {
        maxWidth: 500,
        maxHeight: 500,
        quality: 0.85,
        mimeType: "image/jpeg",
      });

      let finalImageUrl = compressedBase64;

      // 2. Attempt Cloudinary upload if configured on backend
      try {
        const signRes = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ params: {} }),
        });

        if (signRes.ok) {
          const { signature, timestamp, cloudName, apiKey } = await signRes.json();
          if (signature && cloudName && apiKey) {
            setStatusMessage("Uploading to cloud...");
            const formData = new FormData();
            formData.append("file", file);
            formData.append("api_key", apiKey);
            formData.append("timestamp", timestamp);
            formData.append("signature", signature);

            const uploadRes = await fetch(
              `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
              {
                method: "POST",
                body: formData,
              }
            );

            if (uploadRes.ok) {
              const data = await uploadRes.json();
              if (data.secure_url) {
                finalImageUrl = data.secure_url;
              }
            }
          }
        }
      } catch {
        // Smoothly fall back to compressedBase64 if Cloudinary is not configured
      }

      onUpload(finalImageUrl);
      toast.success("Photo uploaded! Click 'Save Changes' to update your profile.");
      setStatusMessage(null);
    } catch (err: any) {
      toast.error(err?.message || "Failed to process image. Please try another file.");
      setStatusMessage(null);
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processAndUploadFile(file);
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/png,image/jpeg,image/webp,image/jpg,image/gif"
        className="hidden"
      />

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isProcessing}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-gray-700 bg-white border border-gray-300 rounded-lg shadow-xs hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-[#eb1c24]/20 transition-all cursor-pointer disabled:opacity-50"
        >
          {isProcessing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#eb1c24]" />
          ) : (
            <Camera className="w-3.5 h-3.5 text-gray-600" />
          )}
          <span>{currentImage ? "Change Photo" : "Upload Photo"}</span>
        </button>

        {currentImage && onRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={isProcessing}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-red-600 bg-red-50/80 border border-red-200/60 rounded-lg hover:bg-red-100/70 transition-all cursor-pointer disabled:opacity-50"
          >
            <X className="w-3.5 h-3.5" />
            <span>Remove</span>
          </button>
        )}
      </div>

      {statusMessage && (
        <p className="text-xs text-blue-600 font-medium flex items-center gap-1.5">
          <Loader2 className="w-3 h-3 animate-spin" />
          {statusMessage}
        </p>
      )}
    </div>
  );
}
