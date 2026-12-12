import { useSyncPreview } from "../model/previewContext";
import {
  ArrowLeft,
  ArrowRight,
  CloudUpload,
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { api } from '@/shared/api/axiosInstance';
import { useAuth } from '@/features/auth/model/AuthContext';
import axios from 'axios';
import Cropper from "react-easy-crop";

export function AvatarCard() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  useSyncPreview("avatar", avatarPreview ?? undefined);
  const [isLoading,setIsLoading] = useState(false);
  const [error,setError] = useState("");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);

  async function handleAvatarSubmit(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) {
      return
    }
    setAvatarFile(file);
    const previewUrl = URL.createObjectURL(file);
    setAvatarPreview(previewUrl);
  }

  async function handleSubmit() {
    if (!avatarFile) {
      console.log("No avatar selected");
      return;
    }

    const formData = new FormData();
    formData.append("avatar", avatarFile);

    try {
      
      setIsLoading(true)

      const response = await api.patch(
        "/users/me",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      console.log("Avatar response:", response.data);

      navigate("/onboarding/bio");

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("STATUS:", error.response?.status);
        console.log("BACKEND:", error.response?.data);
      } else {
        console.error(error);
      }
    }
  }

  return (
    <div className="w-full max-w-xl">
      {/* Step */}

      <p className="text-lg font-semibold text-orange-500">
        Step 4 of 7
      </p>

      {/* Progress */}

      <div className="mt-4 flex gap-2">
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-orange-500" />
        <div className="h-1.5 w-14 rounded-full bg-slate-200" />
        <div className="h-1.5 w-14 rounded-full bg-slate-200" />
        <div className="h-1.5 w-14 rounded-full bg-slate-200" />
      </div>

      {/* Heading */}

      <h1 className="mt-6 text-5xl font-black leading-[1.05] text-slate-900">
        Add a profile{" "}
        <span className="text-orange-500">
          photo
        </span>
      </h1>

      {/* Subtitle */}

      <p className="mt-3 text-lg leading-relaxed text-slate-500">
        This helps people recognize you.
      </p>

      {/* Upload Area */}

      <label
        className="
          mt-8
          flex
          h-48
          w-full
          cursor-pointer
          flex-col
          items-center
          justify-center
          rounded-3xl
          border-2
          border-dashed
          border-slate-200
          bg-slate-50
          transition-all
          duration-300
          hover:border-orange-400
          hover:bg-orange-50
        "
      >
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={handleAvatarSubmit}
        />

        {/* Upload Icon */}
        {
          avatarPreview ?
            <div className="relative h-full w-full overflow-hidden rounded-3xl">
              <Cropper
                image={avatarPreview}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
              />
            </div>
            :
            <>
              <div
                className="
            flex
            h-20
            w-20
            items-center
            justify-center
            rounded-full
            bg-white
            shadow-md
          "
              >
                <CloudUpload
                  size={34}
                  className="text-orange-500"
                />
              </div>

              {/* Text */}

              <p className="mt-4 text-lg font-semibold text-slate-700">
                Drag & drop your image here
              </p>

              <p className="mt-2 text-base text-slate-500">
                or click to browse
              </p>
            </>

        }
      </label>

      {avatarPreview && (
        <div className="mt-5">
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Zoom
          </label>

          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(e) => setZoom(Number(e.target.value))}
            className="w-full"
          />
        </div>
      )}

      {/* File Info */}

      <p className="mt-5 text-center text-sm text-slate-400">
        JPG, PNG or WEBP • Max size 5MB
      </p>

      {/* Buttons */}

      <div className="mt-8 flex items-center justify-between">
        {/* Back */}

        <button
          type="button"
          className="
            flex
            h-14
            items-center
            gap-2
            rounded-2xl
            border
            border-slate-200
            px-8
            font-semibold
            text-slate-700
            transition-all
            duration-300
            hover:-translate-y-0.5
            hover:bg-slate-50
          "
          onClick={() => navigate('/onboarding/username')}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {/* Right Buttons */}

        <div className="flex gap-4">
          <button
            type="button"
            className="
              h-14
              rounded-2xl
              border
              border-slate-200
              px-8
              font-semibold
              text-slate-700
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-slate-50
            "
            onClick={() => navigate('/onboarding/bio')}
          >
            Skip for now
          </button>

          <button
            type="button"
            disabled={isLoading}
            className="
              flex
              h-14
              items-center
              gap-2
              rounded-2xl
              bg-orange-500
              px-10
              font-semibold
              text-white
              transition-all
              duration-300
              hover:-translate-y-0.5
              hover:bg-orange-600
            "
            onClick={handleSubmit}
          >
            {isLoading?"Setting up...":"Next"}

            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}