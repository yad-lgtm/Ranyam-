import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from '../firebase';
import {
  AnniversaryConfig,
  DEFAULT_CONFIG,
  MomentEntry,
} from '../data/anniversaryContent';

export interface CloudKeepsakeRecord {
  id: string;
  config: AnniversaryConfig;
}

const VALID_ID_REGEX = /^[a-zA-Z0-9_\-]+$/;
const UNLOCK_AT_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

function clampText(value: string, fallback: string, maxLength: number): string {
  const trimmed = value.trim();
  if (!trimmed) return fallback.slice(0, maxLength);
  return trimmed.slice(0, maxLength);
}

function sanitizeChapter(entry: MomentEntry, fallback: MomentEntry) {
  return {
    label: clampText(entry.label, fallback.label, 80),
    title: clampText(entry.title, fallback.title, 100),
    detail: clampText(entry.detail, fallback.detail, 400),
  };
}

export function sanitizeConfigForFirestore(config: AnniversaryConfig) {
  const unlockAt = UNLOCK_AT_REGEX.test(config.unlockAt.trim())
    ? config.unlockAt.trim()
    : DEFAULT_CONFIG.unlockAt;

  return {
    recipientName: clampText(config.recipientName, DEFAULT_CONFIG.recipientName, 80),
    senderName: clampText(config.senderName, DEFAULT_CONFIG.senderName, 80),
    unlockAt,
    message: clampText(config.message, DEFAULT_CONFIG.message, 4000),
    quote: clampText(config.quote, DEFAULT_CONFIG.quote, 500),
    quoteAuthor: clampText(config.quoteAuthor, DEFAULT_CONFIG.quoteAuthor, 100),
    chapterOne: sanitizeChapter(config.moments[0], DEFAULT_CONFIG.moments[0]),
    chapterTwo: sanitizeChapter(config.moments[1], DEFAULT_CONFIG.moments[1]),
    chapterThree: sanitizeChapter(config.moments[2], DEFAULT_CONFIG.moments[2]),
  };
}

export function isValidKeepsakeId(id: string): boolean {
  return id.length >= 12 && id.length <= 128 && VALID_ID_REGEX.test(id);
}

export function generateKeepsakeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/-/g, '').slice(0, 20);
  }
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 20; i += 1) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function docDataToConfig(data: Record<string, unknown>): AnniversaryConfig {
  const c1 = (data.chapterOne ?? DEFAULT_CONFIG.moments[0]) as MomentEntry;
  const c2 = (data.chapterTwo ?? DEFAULT_CONFIG.moments[1]) as MomentEntry;
  const c3 = (data.chapterThree ?? DEFAULT_CONFIG.moments[2]) as MomentEntry;

  return {
    recipientName:
      typeof data.recipientName === 'string' ? data.recipientName : DEFAULT_CONFIG.recipientName,
    senderName: typeof data.senderName === 'string' ? data.senderName : DEFAULT_CONFIG.senderName,
    unlockAt: typeof data.unlockAt === 'string' ? data.unlockAt : DEFAULT_CONFIG.unlockAt,
    message: typeof data.message === 'string' ? data.message : DEFAULT_CONFIG.message,
    quote: typeof data.quote === 'string' ? data.quote : DEFAULT_CONFIG.quote,
    quoteAuthor:
      typeof data.quoteAuthor === 'string' ? data.quoteAuthor : DEFAULT_CONFIG.quoteAuthor,
    moments: [
      {
        label: c1?.label || DEFAULT_CONFIG.moments[0].label,
        title: c1?.title || DEFAULT_CONFIG.moments[0].title,
        detail: c1?.detail || DEFAULT_CONFIG.moments[0].detail,
      },
      {
        label: c2?.label || DEFAULT_CONFIG.moments[1].label,
        title: c2?.title || DEFAULT_CONFIG.moments[1].title,
        detail: c2?.detail || DEFAULT_CONFIG.moments[1].detail,
      },
      {
        label: c3?.label || DEFAULT_CONFIG.moments[2].label,
        title: c3?.title || DEFAULT_CONFIG.moments[2].title,
        detail: c3?.detail || DEFAULT_CONFIG.moments[2].detail,
      },
    ],
  };
}

export async function fetchKeepsakeById(keepsakeId: string): Promise<CloudKeepsakeRecord | null> {
  if (!isValidKeepsakeId(keepsakeId)) {
    return null;
  }
  const path = `keepsakes/${keepsakeId}`;
  try {
    const snap = await getDoc(doc(db, 'keepsakes', keepsakeId));
    if (!snap.exists()) {
      return null;
    }
    return {
      id: snap.id,
      config: docDataToConfig(snap.data()),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchLatestUserKeepsake(uid: string): Promise<CloudKeepsakeRecord | null> {
  const path = 'keepsakes';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(1));
    const snap = await getDocs(q);
    if (snap.empty) {
      return null;
    }
    const first = snap.docs[0];
    return {
      id: first.id,
      config: docDataToConfig(first.data()),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveKeepsakeToCloud(
  uid: string,
  existingId: string | null,
  config: AnniversaryConfig,
): Promise<CloudKeepsakeRecord> {
  const sanitized = sanitizeConfigForFirestore(config);

  if (existingId && isValidKeepsakeId(existingId)) {
    const path = `keepsakes/${existingId}`;
    try {
      await updateDoc(doc(db, 'keepsakes', existingId), {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
      return {
        id: existingId,
        config: docDataToConfig(sanitized),
      };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  const newId = generateKeepsakeId();
  const path = `keepsakes/${newId}`;
  try {
    await setDoc(doc(db, 'keepsakes', newId), {
      ownerId: uid,
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id: newId,
      config: docDataToConfig(sanitized),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteKeepsakeFromCloud(keepsakeId: string): Promise<void> {
  if (!isValidKeepsakeId(keepsakeId)) return;
  const path = `keepsakes/${keepsakeId}`;
  try {
    await deleteDoc(doc(db, 'keepsakes', keepsakeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
