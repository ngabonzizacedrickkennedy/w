// sheshape-fn/src/components/admin/programs/ProgramImageUpload.tsx
"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { api } from "@/lib/api";
import { toast } from "react-toastify";
import { Upload, X, Image as ImageIcon } from "lucide-react";

interface ProgramImageUploadProps {
  imageUrl?: string;
  onImageUploaded: (url: string) => void;
}

export function ProgramImageUpload({
  imageUrl,
  onImageUploaded,
}: ProgramImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(imageUrl || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Open file selector
  const handleSelectFile = () => {
    fileInputRef.current?.click();
  };

  // Handle file selection change
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should not exceed 5MB");
      return;
    }

    // Display preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Upload the image
    await uploadImage(file);
  };

  // Upload image to server
  const uploadImage = async (file: File) => {
    const formData = new FormData();
    formData.append("image", file);

    try {
      setIsUploading(true);

      const response = await api.post("/api/uploads/program-image", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const uploadedImageUrl = response.data.imageUrl;
      setPreviewUrl(uploadedImageUrl);
      onImageUploaded(uploadedImageUrl);
      toast.success("Program image uploaded successfully");
    } catch (error: any) {
      console.error("Upload error:", error.response?.data || error.message);

      if (error.response?.status === 401) {
        toast.error("Please log in again");
      } else if (error.response?.status === 403) {
        toast.error("Permission denied - check your role");
      } else if (error.response?.status === 413) {
        toast.error("File too large - max 5MB allowed");
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error("Upload failed: " + (error.message || "Unknown error"));
      }

      // Remove preview on error
      setPreviewUrl(imageUrl || null);
    } finally {
      setIsUploading(false);
    }
  };

  // Remove image
  const handleRemoveImage = () => {
    setPreviewUrl(null);
    onImageUploaded("");

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <CardContent className="pt-6">
      <div className="space-y-4">
        <h3 className="text-lg font-medium">Featured Image</h3>
        <p className="text-sm text-muted-foreground">
          Upload an image to appear as the featured image for your program.
          Recommended size: 1200 x 630 pixels.
        </p>

        {/* Image preview */}
        {previewUrl ? (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden border border-border">
            <Image
              src={previewUrl}
              alt="Program featured image"
              fill
              className="object-cover"
            />
            <Button
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2"
              onClick={handleRemoveImage}
              disabled={isUploading}
            >
              <X className="h-4 w-4 mr-1" />
              Remove
            </Button>
          </div>
        ) : (
          <div className="w-full aspect-video bg-neutral-100 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-border">
            <ImageIcon className="h-12 w-12 text-neutral-400 mb-2" />
            <p className="text-sm text-neutral-600">No image uploaded</p>
          </div>
        )}

        {/* Upload button */}
        <div className="flex gap-2">
          <Button
            type="button"
            onClick={handleSelectFile}
            disabled={isUploading}
            className="w-full"
          >
            {isUploading ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                {previewUrl ? "Change Image" : "Upload Image"}
              </>
            )}
          </Button>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            disabled={isUploading}
          />
        </div>

        <p className="text-xs text-muted-foreground">
          Supported formats: JPG, PNG, WebP. Maximum size: 5MB.
        </p>
      </div>
    </CardContent>
  );
}
