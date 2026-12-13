import { createClient, SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("your-project-id");

let clientInstance: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!clientInstance) {
    clientInstance = createClient(supabaseUrl, supabaseAnonKey);
  }
  return clientInstance;
}

/**
 * Kompres gambar di sisi browser menggunakan HTML5 Canvas sebelum diunggah.
 */
export function compressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.82
): Promise<{ dataUrl: string; blob: Blob }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = (event.target?.result as string) || "";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas context tidak tersedia"));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);

        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Gagal mengonversi gambar"));
              return;
            }
            resolve({ dataUrl, blob });
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => reject(new Error("Gagal membaca file gambar"));
    };
    reader.onerror = () => reject(new Error("Gagal memuat file"));
  });
}

/**
 * Upload foto berita ke Supabase Storage bucket `berita-images`.
 * Otomatis fallback ke Data URL terkompresi jika bucket belum tersedia.
 */
export async function uploadBeritaPhoto(file: File): Promise<string> {
  const { dataUrl, blob } = await compressImageFile(file);
  const supabase = getSupabaseClient();

  if (!supabase) {
    return dataUrl;
  }

  try {
    const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filePath = `kegiatan/${Date.now()}-${cleanName}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from("berita-images")
      .upload(filePath, blob, {
        contentType: "image/jpeg",
        upsert: false,
      });

    if (uploadError) {
      console.warn("Storage bucket fallback ke Data URL:", uploadError.message);
      return dataUrl;
    }

    const { data: publicUrlData } = supabase.storage
      .from("berita-images")
      .getPublicUrl(filePath);

    return publicUrlData?.publicUrl || dataUrl;
  } catch {
    return dataUrl;
  }
}
