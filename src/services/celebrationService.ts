import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  serverTimestamp
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, OperationType, handleFirestoreError } from '../firebase';
import {
  CelebrationPayload,
  CelebrationRecord,
  SavedThemeRecord,
  ThemeConfig
} from '../types';
import { hydrateLegacyPayload } from '../data/initialData';

export function generateSafeId(prefix = 'cel'): string {
  const rand = Math.random().toString(36).substring(2, 9);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

/**
 * Removes undefined values recursively because Firestore rejects `undefined` fields.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export async function ensureUserProfile(user: User): Promise<void> {
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');
  try {
    const existingSnap = await getDoc(ref);
    if (!existingSnap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        email: (user.email || `${user.uid}@user.local`).slice(0, 254),
        displayName: (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 120),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(ref, {
        email: (user.email || `${user.uid}@user.local`).slice(0, 254),
        displayName: (user.displayName || user.email?.split('@')[0] || 'Creator').slice(0, 120),
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function listUserCelebrations(uid: string): Promise<CelebrationRecord[]> {
  const path = 'celebrations';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const raw = d.data() as CelebrationRecord;
      return {
        ...raw,
        id: d.id,
        draftData: hydrateLegacyPayload(raw.draftData)
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function createCelebration(
  uid: string,
  payload: CelebrationPayload,
  explicitId?: string
): Promise<CelebrationRecord> {
  const id = explicitId || generateSafeId('cel');
  const path = `celebrations/${id}`;
  const cleanPayload = stripUndefined(payload);
  const title = (cleanPayload.settings.heroTitle || cleanPayload.settings.occasionName || 'My Celebration').slice(0, 160);
  const occasionType = (cleanPayload.settings.occasionName || cleanPayload.settings.occasionId || 'celebration').slice(0, 64);

  const docData = {
    id,
    ownerId: uid,
    title,
    occasionType,
    isPublished: false,
    publishedId: id,
    draftData: cleanPayload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  try {
    await setDoc(doc(db, 'celebrations', id), docData);
    return {
      ...docData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function saveCelebrationDraft(
  celebrationId: string,
  uid: string,
  payload: CelebrationPayload
): Promise<void> {
  const path = `celebrations/${celebrationId}`;
  const ref = doc(db, 'celebrations', celebrationId);
  const cleanPayload = stripUndefined(payload);
  const title = (cleanPayload.settings.heroTitle || cleanPayload.settings.occasionName || 'My Celebration').slice(0, 160);
  const occasionType = (cleanPayload.settings.occasionName || cleanPayload.settings.occasionId || 'celebration').slice(0, 64);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: celebrationId,
        ownerId: uid,
        title,
        occasionType,
        isPublished: false,
        publishedId: celebrationId,
        draftData: cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(ref, {
        title,
        occasionType,
        draftData: cleanPayload,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function publishCelebration(
  celebrationId: string,
  uid: string,
  payload: CelebrationPayload
): Promise<{ celebrationId: string; shareUrl: string }> {
  const cleanPayload = stripUndefined(payload);
  const title = (cleanPayload.settings.heroTitle || cleanPayload.settings.occasionName || 'My Celebration').slice(0, 160);
  const occasionType = (cleanPayload.settings.occasionName || cleanPayload.settings.occasionId || 'celebration').slice(0, 64);

  // 1. Ensure draft doc exists and is marked published
  const draftRef = doc(db, 'celebrations', celebrationId);
  const draftPath = `celebrations/${celebrationId}`;
  try {
    const draftSnap = await getDoc(draftRef);
    if (!draftSnap.exists()) {
      await setDoc(draftRef, {
        id: celebrationId,
        ownerId: uid,
        title,
        occasionType,
        isPublished: true,
        publishedId: celebrationId,
        draftData: cleanPayload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(draftRef, {
        title,
        occasionType,
        isPublished: true,
        publishedId: celebrationId,
        draftData: cleanPayload,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, draftPath);
  }

  // 2. Write or update the public published snapshot
  const pubRef = doc(db, 'publishedCelebrations', celebrationId);
  const pubPath = `publishedCelebrations/${celebrationId}`;
  try {
    const pubSnap = await getDoc(pubRef);
    if (!pubSnap.exists()) {
      await setDoc(pubRef, {
        id: celebrationId,
        ownerId: uid,
        title,
        occasionType,
        publishedData: cleanPayload,
        publishedAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } else {
      await updateDoc(pubRef, {
        title,
        occasionType,
        publishedData: cleanPayload,
        updatedAt: serverTimestamp()
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, pubPath);
  }

  const shareUrl = `${window.location.origin}/celebrate/${celebrationId}`;
  return { celebrationId, shareUrl };
}

export async function deleteUserCelebration(celebrationId: string): Promise<void> {
  try {
    const pubRef = doc(db, 'publishedCelebrations', celebrationId);
    const pubSnap = await getDoc(pubRef);
    if (pubSnap.exists()) {
      await deleteDoc(pubRef);
    }
  } catch (err) {
    // Ignore if published doc doesn't exist yet
    console.warn('Note deleting published snapshot:', err);
  }

  const path = `celebrations/${celebrationId}`;
  try {
    await deleteDoc(doc(db, 'celebrations', celebrationId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function loadPublicCelebration(celebrationId: string): Promise<{
  payload: CelebrationPayload;
  ownerId?: string;
} | null> {
  // 1. Check Firestore publishedCelebrations (publicly readable without login)
  try {
    const pubRef = doc(db, 'publishedCelebrations', celebrationId);
    const pubSnap = await getDoc(pubRef);
    if (pubSnap.exists()) {
      const data = pubSnap.data();
      return {
        payload: hydrateLegacyPayload(data.publishedData),
        ownerId: data.ownerId
      };
    }
  } catch (err) {
    console.warn('Firestore public read fallback check:', err);
  }

  // 2. Legacy backward-compatibility fallback to /api/stories/:id
  try {
    const res = await fetch(`/api/stories/${encodeURIComponent(celebrationId)}`);
    if (res.ok) {
      const json = await res.json();
      if (json.success && json.data) {
        return {
          payload: hydrateLegacyPayload(json.data)
        };
      }
    }
  } catch (err) {
    console.warn('Legacy story fetch failed:', err);
  }

  return null;
}

export async function listSavedThemes(uid: string): Promise<SavedThemeRecord[]> {
  const path = `users/${uid}/themes`;
  try {
    const q = query(collection(db, 'users', uid, 'themes'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as SavedThemeRecord);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function saveUserTheme(uid: string, theme: ThemeConfig): Promise<SavedThemeRecord> {
  const themeId = generateSafeId('thm');
  const path = `users/${uid}/themes/${themeId}`;
  const cleanConfig = stripUndefined({ ...theme, id: themeId });
  const record = {
    id: themeId,
    ownerId: uid,
    name: (theme.name || 'Custom Theme').slice(0, 80),
    config: cleanConfig,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  };

  try {
    await setDoc(doc(db, 'users', uid, 'themes', themeId), record);
    return {
      ...record,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteUserTheme(uid: string, themeId: string): Promise<void> {
  const path = `users/${uid}/themes/${themeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'themes', themeId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
