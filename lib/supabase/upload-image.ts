import { createClient } from "./client";
import { uid } from "@/lib/site-schema";

/** Si hay sesión, sube la imagen (ya reducida) a Supabase Storage y devuelve
 *  su URL pública. Sin sesión devuelve null y se guarda en el borrador local. */
export async function uploadImageDataUrl(dataUrl: string): Promise<string | null> {
  const supabase = createClient();
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;

  const blob = await (await fetch(dataUrl)).blob();
  const path = `${session.user.id}/${uid()}.jpg`;
  const { error } = await supabase.storage
    .from("site-images")
    .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (error) return null;
  return supabase.storage.from("site-images").getPublicUrl(path).data.publicUrl;
}
