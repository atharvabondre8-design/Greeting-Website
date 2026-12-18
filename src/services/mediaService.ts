import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { auth, storage } from '../firebase';

export type MediaFolder = 'images' | 'audio' | 'videos' | 'themes';

/**
 * Uploads an image, audio, or video file to Firebase Storage when available,
 * with automatic fallback to the server /api/upload cloud endpoint so media
 * always resolves to a persistent public URL rather than temporary browser storage.
 */
export async function uploadCloudMedia(
  file: File,
  folder: MediaFolder = 'images'
): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 64);

  // Attempt Firebase Storage first when user is signed in
  if (auth.currentUser) {
    try {
      const storageRef = ref(
        storage,
        `celebrations/${auth.currentUser.uid}/${folder}/${Date.now()}_${safeName}`
      );
      const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type || undefined
      });
      const downloadUrl = await getDownloadURL(snapshot.ref);
      if (downloadUrl) {
        return downloadUrl;
      }
    } catch (storageErr) {
      console.warn('Firebase Storage unavailable or unconfigured, using server media store:', storageErr);
    }
  }

  // Fallback to persistent server cloud upload endpoint (/uploads/...)
  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected file'));
    reader.readAsDataURL(file);
  });

  const res = await fetch('/api/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      filename: safeName,
      base64Data
    })
  });

  const data = await res.json();
  if (!res.ok || !data.success || !data.url) {
    throw new Error(data.error || 'Media upload failed');
  }

  return data.url as string;
}
