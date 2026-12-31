"use client";

import React, { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useApp } from "@/context/AppContext";
import toast from "react-hot-toast";
import {
  User,
  Mail,
  Lock,
  Image as ImageIcon,
  ArrowRight,
  Upload,
  Eye,
  EyeOff,
  X,
  Check,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const { refreshUser, BACKEND_URL } = useApp();
  const fileInputRef = useRef(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validatePassword = (pass) => {
    if (pass.length < 6) return "Password must be at least 6 characters long.";
    if (!/[A-Z]/.test(pass)) return "Password must include at least one uppercase letter.";
    if (!/[a-z]/.test(pass)) return "Password must include at least one lowercase letter.";
    return null;
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image size must be less than 10MB");
      return;
    }

    setUploading(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 400;
          const MAX_HEIGHT = 400;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round(height * (MAX_WIDTH / width));
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round(width * (MAX_HEIGHT / height));
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          setImageUrl(compressedDataUrl);
          toast.success("Profile photo uploaded");
        } catch (canvasErr) {
          setImageUrl(event.target.result);
          toast.success("Profile photo loaded");
        } finally {
          setUploading(false);
        }
      };

      img.onerror = () => {
        toast.error("Could not process selected image file");
        setUploading(false);
      };

      img.src = event.target.result;
    };

    reader.onerror = () => {
      toast.error("Error reading file from disk");
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const passError = validatePassword(password);
    if (passError) {
      toast.error(passError);
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(`${BACKEND_URL}/api/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          password,
          image: imageUrl || "",
          role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.message || "Registration failed");
        setLoading(false);
        return;
      }

      if (data.token) {
        localStorage.setItem("pulseforge_token", data.token);
      }
      if (data.user) {
        localStorage.setItem("pulseforge_cached_user", JSON.stringify(data.user));
      }

      await refreshUser(email, name, imageUrl);
      toast.success("Account created");
      router.push("/dashboard");
    } catch (err) {
      console.error("Registration error:", err);
      toast.error("Registration error encountered");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-main)] text-[var(--text-main)] transition-colors">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-16 px-6">
        <div className="w-full max-w-md p-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-main)] space-y-6">
          <div className="space-y-2">
            <p className="font-mono text-xs text-[var(--text-muted)]">New membership</p>
            <h1 className="scene-display text-5xl text-[var(--text-main)]">Join studio</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              Create your account as a member or coaching instructor.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)] block">
                Full name
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Morgan"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                  required
                />
                <User className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)] block">
                Email address
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@pulseforge.fit"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                  required
                />
                <Mail className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)] block">
                Account role
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={`h-10 px-4 rounded-lg border text-sm font-medium transition-colors ${
                    role === "user"
                      ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                      : "bg-[var(--bg-elevated)] border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                  }`}
                >
                  Member
                </button>
                <button
                  type="button"
                  onClick={() => setRole("trainer")}
                  className={`h-10 px-4 rounded-lg border text-sm font-medium transition-colors ${
                    role === "trainer"
                      ? "bg-[var(--text-main)] text-[var(--bg-main)] border-transparent"
                      : "bg-[var(--bg-elevated)] border-[var(--border-main)] text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                  }`}
                >
                  Trainer
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-medium text-[var(--text-secondary)] block">
                Profile photo
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://... or upload below"
                  className="w-full h-11 pl-10 pr-4 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                />
                <ImageIcon className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              </div>

              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full h-10 rounded-lg border border-dashed border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <Upload className="w-3.5 h-3.5" strokeWidth={1.5} />
                {uploading ? "Uploading..." : "Upload from device"}
              </button>

              {imageUrl && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)]">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={imageUrl}
                      alt="Preview"
                      className="w-9 h-9 rounded-md object-cover"
                      onError={(e) => (e.target.style.display = "none")}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[var(--text-main)] flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-[var(--positive)]" strokeWidth={2} />
                        Photo attached
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl("");
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--negative)] transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-[var(--text-secondary)] block">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 6 chars, upper and lower case"
                  className="w-full h-11 pl-10 pr-11 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-main)] text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] transition-colors"
                  required
                />
                <Lock className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                At least 6 characters with one uppercase and one lowercase letter.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || uploading}
              className="btn-studio-primary w-full h-11 text-sm flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
            >
              {loading ? "Creating account..." : `Create ${role === "trainer" ? "trainer" : "member"} account`}
              {!loading && <ArrowRight className="w-4 h-4" strokeWidth={1.5} />}
            </button>
          </form>

          <p className="text-xs text-center text-[var(--text-secondary)] pt-2">
            Already have an account?{" "}
            <Link href="/login" className="text-[var(--text-main)] underline underline-offset-4 hover:text-[var(--accent)]">
              Log in
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
