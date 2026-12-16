import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  AdminGrantRecord,
  AppRatingRecord,
  CurrencyTransaction,
  GameProgress,
  LanguageCode,
  PurchaseRequestRecord,
} from '../types/game';
import { addLightbulbs } from './currencyManager';
import { MAX_LEVELS } from './progressManager';

const VALID_LANGUAGES: LanguageCode[] = ['en', 'es', 'fr', 'de'];
const BOOTSTRAP_ADMIN_EMAIL = 'thapasangeet2@gmail.com';
const PENDING_RATING_KEY = 'brainnote_pending_rating_v1';

interface CloudUserProgressDoc {
  ownerId: string;
  displayName: string;
  currentLevel: number;
  highestUnlockedLevel: number;
  completedLevels: number[];
  skippedLevels: number[];
  unlockedHints: string[];
  revealedAnswers: string[];
  lightbulbs: number;
  dailyCompletedDates: string[];
  dailyLastCompletedAt: number;
  dailyLoginAt: number;
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  language: LanguageCode;
  ratingStars: number;
  ratingSubmittedAt: number;
  isVip: boolean;
  adsRemoved: boolean;
  claimedSocials: string[];
  claimedGrantBulbs: number;
  recentTransactions: CurrencyTransaction[];
}

function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function sanitizeStringArray(arr: string[], maxLen: number, maxItemLen: number): string[] {
  return arr
    .filter((s) => typeof s === 'string' && s.length > 0)
    .map((s) => s.slice(0, maxItemLen))
    .slice(0, maxLen);
}

function sanitizeIntArray(arr: number[], maxLen: number, min: number, max: number): number[] {
  return arr
    .filter((n) => Number.isFinite(n))
    .map((n) => clampInt(n, min, max))
    .slice(0, maxLen);
}

function sanitizeTransactions(txs: CurrencyTransaction[]): CurrencyTransaction[] {
  return txs.slice(0, 50).map((tx, idx) => ({
    id: String(tx.id || `tx_${idx}`).slice(0, 64),
    label: String(tx.label || 'Activity').slice(0, 100),
    amount: clampInt(tx.amount ?? 0, -100000, 100000),
    timestamp: clampInt(tx.timestamp ?? Date.now(), 0, 9999999999999),
  }));
}

export function emailToGrantId(email: string): string {
  return `g_${email.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`.slice(0, 128);
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if ((user.email || '').trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export function buildCloudPayload(user: User, progress: GameProgress): CloudUserProgressDoc {
  const language: LanguageCode = VALID_LANGUAGES.includes(progress.settings.language)
    ? progress.settings.language
    : 'en';

  return {
    ownerId: user.uid,
    displayName: (user.displayName || 'BrainNote Player').slice(0, 100),
    currentLevel: clampInt(progress.currentLevel, 1, MAX_LEVELS),
    highestUnlockedLevel: clampInt(progress.highestUnlockedLevel, 1, MAX_LEVELS),
    completedLevels: sanitizeIntArray(progress.completedLevels, 700, 1, MAX_LEVELS),
    skippedLevels: sanitizeIntArray(progress.skippedLevels, 700, 1, MAX_LEVELS),
    unlockedHints: sanitizeStringArray(progress.unlockedHints, 700, 128),
    revealedAnswers: sanitizeStringArray(progress.revealedAnswers, 700, 128),
    lightbulbs: clampInt(progress.lightbulbs, 0, 1000000),
    dailyCompletedDates: sanitizeStringArray(progress.daily.completedDates, 500, 32),
    dailyLastCompletedAt: clampInt(progress.daily.lastCompletedAt ?? 0, 0, 9999999999999),
    dailyLoginAt: clampInt(progress.daily.loginAt ?? 0, 0, 9999999999999),
    soundEnabled: Boolean(progress.settings.soundEnabled),
    musicEnabled: Boolean(progress.settings.musicEnabled),
    vibrationEnabled: Boolean(progress.settings.vibrationEnabled),
    language,
    ratingStars: clampInt(progress.rating.stars, 0, 5),
    ratingSubmittedAt: clampInt(progress.rating.submittedAt ?? 0, 0, 9999999999999),
    isVip: Boolean(progress.shop?.isVip),
    adsRemoved: Boolean(progress.shop?.adsRemoved),
    claimedSocials: sanitizeStringArray(progress.shop?.claimedSocials || [], 10, 32),
    claimedGrantBulbs: clampInt(progress.shop?.claimedGrantBulbs ?? 0, 0, 1000000),
    recentTransactions: sanitizeTransactions(progress.transactions),
  };
}

export function serializeProgressSnapshot(progress: GameProgress): string {
  return JSON.stringify({
    currentLevel: progress.currentLevel,
    highestUnlockedLevel: progress.highestUnlockedLevel,
    completedLevels: progress.completedLevels,
    skippedLevels: progress.skippedLevels,
    unlockedHints: progress.unlockedHints,
    revealedAnswers: progress.revealedAnswers,
    lightbulbs: progress.lightbulbs,
    daily: progress.daily,
    settings: progress.settings,
    rating: progress.rating,
    shop: progress.shop,
    transactionsCount: progress.transactions.length,
    latestTxId: progress.transactions[0]?.id ?? '',
  });
}

export function cloudDocToGameProgress(data: Partial<CloudUserProgressDoc>): GameProgress {
  const language: LanguageCode =
    data.language && VALID_LANGUAGES.includes(data.language) ? data.language : 'en';

  return {
    currentLevel: clampInt(data.currentLevel ?? 1, 1, MAX_LEVELS),
    highestUnlockedLevel: clampInt(data.highestUnlockedLevel ?? 1, 1, MAX_LEVELS),
    completedLevels: Array.isArray(data.completedLevels) ? data.completedLevels : [],
    skippedLevels: Array.isArray(data.skippedLevels) ? data.skippedLevels : [],
    unlockedHints: Array.isArray(data.unlockedHints) ? data.unlockedHints : [],
    revealedAnswers: Array.isArray(data.revealedAnswers) ? data.revealedAnswers : [],
    lightbulbs: clampInt(data.lightbulbs ?? 50, 0, 1000000),
    transactions: Array.isArray(data.recentTransactions) ? data.recentTransactions : [],
    daily: {
      completedDates: Array.isArray(data.dailyCompletedDates) ? data.dailyCompletedDates : [],
      lastCompletedAt:
        typeof data.dailyLastCompletedAt === 'number' && data.dailyLastCompletedAt > 0
          ? data.dailyLastCompletedAt
          : null,
      loginAt:
        typeof data.dailyLoginAt === 'number' && data.dailyLoginAt > 0
          ? data.dailyLoginAt
          : null,
    },
    settings: {
      soundEnabled: data.soundEnabled ?? true,
      musicEnabled: data.musicEnabled ?? false,
      vibrationEnabled: data.vibrationEnabled ?? true,
      language,
    },
    rating: {
      stars: clampInt(data.ratingStars ?? 0, 0, 5),
      submittedAt:
        typeof data.ratingSubmittedAt === 'number' && data.ratingSubmittedAt > 0
          ? data.ratingSubmittedAt
          : null,
    },
    shop: {
      isVip: Boolean(data.isVip),
      adsRemoved: Boolean(data.adsRemoved),
      claimedSocials: Array.isArray(data.claimedSocials) ? data.claimedSocials : [],
      claimedGrantBulbs: clampInt(data.claimedGrantBulbs ?? 0, 0, 1000000),
    },
  };
}

export function mergeLocalAndCloudProgress(
  local: GameProgress,
  cloud: GameProgress
): GameProgress {
  const uniqNums = (a: number[], b: number[]) =>
    Array.from(new Set([...a, ...b])).sort((x, y) => x - y);
  const uniqStrs = (a: string[], b: string[]) => Array.from(new Set([...a, ...b]));

  const mergedCompleted = uniqNums(local.completedLevels, cloud.completedLevels);
  const mergedSkipped = uniqNums(local.skippedLevels, cloud.skippedLevels);
  const highestUnlockedLevel = Math.max(
    local.highestUnlockedLevel,
    cloud.highestUnlockedLevel
  );

  const localUntouched =
    local.completedLevels.length === 0 &&
    local.skippedLevels.length === 0 &&
    local.highestUnlockedLevel === 1;

  const currentLevel = localUntouched
    ? cloud.currentLevel
    : Math.max(local.currentLevel, cloud.currentLevel);

  const txMap = new Map<string, CurrencyTransaction>();
  [...local.transactions, ...cloud.transactions].forEach((tx) => {
    if (!txMap.has(tx.id)) {
      txMap.set(tx.id, tx);
    }
  });
  const mergedTx = Array.from(txMap.values())
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 50);

  return {
    currentLevel: Math.min(MAX_LEVELS, Math.max(1, currentLevel)),
    highestUnlockedLevel: Math.min(MAX_LEVELS, Math.max(1, highestUnlockedLevel)),
    completedLevels: mergedCompleted,
    skippedLevels: mergedSkipped,
    unlockedHints: uniqStrs(local.unlockedHints, cloud.unlockedHints),
    revealedAnswers: uniqStrs(local.revealedAnswers, cloud.revealedAnswers),
    lightbulbs: localUntouched
      ? cloud.lightbulbs
      : Math.max(local.lightbulbs, cloud.lightbulbs),
    transactions: mergedTx,
    daily: {
      completedDates: uniqStrs(local.daily.completedDates, cloud.daily.completedDates),
      lastCompletedAt: Math.max(
        local.daily.lastCompletedAt ?? 0,
        cloud.daily.lastCompletedAt ?? 0
      ) || null,
      loginAt: cloud.daily.loginAt ?? local.daily.loginAt ?? null,
    },
    settings: localUntouched ? cloud.settings : local.settings,
    rating: {
      stars: Math.max(local.rating.stars, cloud.rating.stars),
      submittedAt: cloud.rating.submittedAt ?? local.rating.submittedAt,
    },
    shop: {
      isVip: Boolean(cloud.shop?.isVip),
      adsRemoved: Boolean(cloud.shop?.adsRemoved),
      claimedSocials: uniqStrs(
        local.shop?.claimedSocials || [],
        cloud.shop?.claimedSocials || []
      ),
      claimedGrantBulbs: Math.max(
        local.shop?.claimedGrantBulbs ?? 0,
        cloud.shop?.claimedGrantBulbs ?? 0
      ),
    },
  };
}

export async function fetchUserGrantByEmail(
  email: string
): Promise<AdminGrantRecord | null> {
  const emailLower = email.trim().toLowerCase();
  if (!emailLower) return null;
  const path = 'grants';
  try {
    const q = query(
      collection(db, path),
      where('targetEmail', '==', emailLower),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const d = snap.docs[0];
    const data = d.data();
    return {
      id: d.id,
      targetEmail: String(data.targetEmail || emailLower),
      grantVip: Boolean(data.grantVip),
      grantAdsRemoved: Boolean(data.grantAdsRemoved),
      bonusBulbs: clampInt(Number(data.bonusBulbs ?? 0), 0, 1000000),
      grantedBy: String(data.grantedBy || ''),
      updatedAtMs:
        data.updatedAt && typeof data.updatedAt.toMillis === 'function'
          ? data.updatedAt.toMillis()
          : Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function applyAdminGrantToProgress(
  progress: GameProgress,
  grant: AdminGrantRecord | null,
  isAdmin: boolean
): GameProgress {
  const prevShop = progress.shop ?? {
    isVip: false,
    adsRemoved: false,
    claimedSocials: [],
    claimedGrantBulbs: 0,
  };
  const alreadyClaimed = prevShop.claimedGrantBulbs ?? 0;

  if (!grant) {
    if (isAdmin) return progress;
    if (!prevShop.isVip && !prevShop.adsRemoved) return progress;
    return {
      ...progress,
      shop: {
        ...prevShop,
        isVip: false,
        adsRemoved: false,
      },
    };
  }

  let next = progress;
  const bulbDelta = Math.max(0, grant.bonusBulbs - alreadyClaimed);
  if (bulbDelta > 0) {
    next = addLightbulbs(next, bulbDelta, 'Admin Granted Lightbulbs');
  }

  return {
    ...next,
    shop: {
      ...prevShop,
      isVip: isAdmin ? Boolean(grant.grantVip || prevShop.isVip) : grant.grantVip,
      adsRemoved: isAdmin
        ? Boolean(grant.grantAdsRemoved || prevShop.adsRemoved)
        : grant.grantAdsRemoved,
      claimedSocials: prevShop.claimedSocials,
      claimedGrantBulbs: Math.max(alreadyClaimed, grant.bonusBulbs),
    },
  };
}

export async function loadUserCloudProgress(
  uid: string
): Promise<{ progress: GameProgress | null; exists: boolean }> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) {
      return { progress: null, exists: false };
    }
    const data = snap.data() as Partial<CloudUserProgressDoc>;
    return { progress: cloudDocToGameProgress(data), exists: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserCloudProgress(
  user: User,
  progress: GameProgress,
  knownExists?: boolean
): Promise<void> {
  const uid = user.uid;
  const userPath = `users/${uid}`;
  const userRef = doc(db, 'users', uid);
  const payload = buildCloudPayload(user, progress);

  let exists = knownExists;
  if (exists === undefined) {
    try {
      const check = await getDoc(userRef);
      exists = check.exists();
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, userPath);
    }
  }

  try {
    if (!exists) {
      await setDoc(userRef, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const { ownerId: _ignoredOwner, ...updatable } = payload;
      await updateDoc(userRef, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      exists ? OperationType.UPDATE : OperationType.CREATE,
      userPath
    );
  }

  const privatePath = `users/${uid}/private/account`;
  const privateRef = doc(db, 'users', uid, 'private', 'account');
  let privateExists = false;
  try {
    const privateCheck = await getDoc(privateRef);
    privateExists = privateCheck.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, privatePath);
  }

  const email = (user.email || '').slice(0, 254);
  const photoUrl = (user.photoURL || '').slice(0, 512);

  try {
    if (!privateExists) {
      await setDoc(privateRef, {
        ownerId: uid,
        email,
        photoUrl,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(privateRef, {
        email,
        photoUrl,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      privateExists ? OperationType.UPDATE : OperationType.CREATE,
      privatePath
    );
  }
}

export async function submitPurchaseRequest(
  user: User,
  item: {
    id: string;
    title: string;
    priceLabel: string;
    bulbs: number;
    unlockVip?: boolean;
    removeAds?: boolean;
  }
): Promise<void> {
  const email = (user.email || '').trim().toLowerCase().slice(0, 254);
  const reqId = `req_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `purchaseRequests/${reqId}`;
  try {
    await setDoc(doc(db, 'purchaseRequests', reqId), {
      ownerId: user.uid,
      requesterEmail: email,
      requesterName: (user.displayName || 'Player').slice(0, 100),
      itemId: item.id.slice(0, 64),
      itemTitle: item.title.slice(0, 100),
      priceLabel: item.priceLabel.slice(0, 32),
      bulbs: clampInt(item.bulbs, 0, 10000),
      unlockVip: Boolean(item.unlockVip),
      removeAds: Boolean(item.removeAds),
      status: 'pending',
      reviewedBy: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMyPurchaseRequests(
  uid: string
): Promise<PurchaseRequestRecord[]> {
  const path = 'purchaseRequests';
  try {
    const q = query(
      collection(db, path),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ownerId: String(data.ownerId || uid),
          requesterEmail: String(data.requesterEmail || ''),
          requesterName: String(data.requesterName || ''),
          itemId: String(data.itemId || ''),
          itemTitle: String(data.itemTitle || ''),
          priceLabel: String(data.priceLabel || ''),
          bulbs: clampInt(Number(data.bulbs ?? 0), 0, 10000),
          unlockVip: Boolean(data.unlockVip),
          removeAds: Boolean(data.removeAds),
          status: (data.status as PurchaseRequestRecord['status']) || 'pending',
          reviewedBy: String(data.reviewedBy || ''),
          createdAtMs:
            data.createdAt && typeof data.createdAt.toMillis === 'function'
              ? data.createdAt.toMillis()
              : Date.now(),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/* ---------------- ADMIN OPERATIONS ---------------- */

export async function adminUpsertGrant(
  adminUser: User,
  rawEmail: string,
  options: {
    grantVip?: boolean;
    grantAdsRemoved?: boolean;
    addBulbs?: number;
    setExactVip?: boolean;
    setExactAdsRemoved?: boolean;
  }
): Promise<AdminGrantRecord> {
  const targetEmail = rawEmail.trim().toLowerCase().slice(0, 254);
  const grantId = emailToGrantId(targetEmail);
  const path = `grants/${grantId}`;
  const ref = doc(db, 'grants', grantId);

  let existingData: {
    grantVip: boolean;
    grantAdsRemoved: boolean;
    bonusBulbs: number;
  } | null = null;

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const d = snap.data();
      existingData = {
        grantVip: Boolean(d.grantVip),
        grantAdsRemoved: Boolean(d.grantAdsRemoved),
        bonusBulbs: clampInt(Number(d.bonusBulbs ?? 0), 0, 1000000),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  const nextVip =
    options.setExactVip !== undefined
      ? options.setExactVip
      : Boolean(existingData?.grantVip || options.grantVip);
  const nextAds =
    options.setExactAdsRemoved !== undefined
      ? options.setExactAdsRemoved
      : Boolean(existingData?.grantAdsRemoved || options.grantAdsRemoved);
  const nextBulbs = clampInt(
    (existingData?.bonusBulbs ?? 0) + Math.max(0, options.addBulbs ?? 0),
    0,
    1000000
  );

  try {
    if (!existingData) {
      await setDoc(ref, {
        targetEmail,
        grantVip: nextVip,
        grantAdsRemoved: nextAds,
        bonusBulbs: nextBulbs,
        grantedBy: adminUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        grantVip: nextVip,
        grantAdsRemoved: nextAds,
        bonusBulbs: nextBulbs,
        grantedBy: adminUser.uid,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(
      error,
      existingData ? OperationType.UPDATE : OperationType.CREATE,
      path
    );
  }

  return {
    id: grantId,
    targetEmail,
    grantVip: nextVip,
    grantAdsRemoved: nextAds,
    bonusBulbs: nextBulbs,
    grantedBy: adminUser.uid,
    updatedAtMs: Date.now(),
  };
}

export async function adminListGrants(): Promise<AdminGrantRecord[]> {
  const path = 'grants';
  try {
    const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        targetEmail: String(data.targetEmail || ''),
        grantVip: Boolean(data.grantVip),
        grantAdsRemoved: Boolean(data.grantAdsRemoved),
        bonusBulbs: clampInt(Number(data.bonusBulbs ?? 0), 0, 1000000),
        grantedBy: String(data.grantedBy || ''),
        updatedAtMs:
          data.updatedAt && typeof data.updatedAt.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminListPurchaseRequests(): Promise<PurchaseRequestRecord[]> {
  const path = 'purchaseRequests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || ''),
        requesterEmail: String(data.requesterEmail || ''),
        requesterName: String(data.requesterName || ''),
        itemId: String(data.itemId || ''),
        itemTitle: String(data.itemTitle || ''),
        priceLabel: String(data.priceLabel || ''),
        bulbs: clampInt(Number(data.bulbs ?? 0), 0, 10000),
        unlockVip: Boolean(data.unlockVip),
        removeAds: Boolean(data.removeAds),
        status: (data.status as PurchaseRequestRecord['status']) || 'pending',
        reviewedBy: String(data.reviewedBy || ''),
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminReviewPurchaseRequest(
  adminUser: User,
  req: PurchaseRequestRecord,
  decision: 'approved' | 'rejected'
): Promise<void> {
  if (decision === 'approved') {
    await adminUpsertGrant(adminUser, req.requesterEmail, {
      grantVip: req.unlockVip,
      grantAdsRemoved: req.removeAds,
      addBulbs: req.bulbs,
    });
  }

  const path = `purchaseRequests/${req.id}`;
  try {
    await updateDoc(doc(db, 'purchaseRequests', req.id), {
      status: decision,
      reviewedBy: adminUser.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

/* ---------------- RATINGS TO ADMIN MAIL ---------------- */

export async function submitAppRatingToCloud(
  user: User,
  stars: number,
  comment = ''
): Promise<void> {
  const safeStars = clampInt(stars, 1, 5);
  const email = (user.email || '').trim().toLowerCase().slice(0, 254);
  if (!email) return;
  const ratingId = `rate_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `ratings/${ratingId}`;
  try {
    await setDoc(doc(db, 'ratings', ratingId), {
      ownerId: user.uid,
      raterEmail: email,
      raterName: (user.displayName || 'Player').slice(0, 100),
      recipientEmail: BOOTSTRAP_ADMIN_EMAIL,
      stars: safeStars,
      comment: comment.slice(0, 500),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function queuePendingAppRating(stars: number, comment = ''): void {
  try {
    localStorage.setItem(
      PENDING_RATING_KEY,
      JSON.stringify({
        stars: clampInt(stars, 1, 5),
        comment: comment.slice(0, 500),
      })
    );
  } catch {
    // Ignore storage quota errors
  }
}

export async function flushPendingAppRating(user: User): Promise<void> {
  try {
    const raw = localStorage.getItem(PENDING_RATING_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as { stars?: number; comment?: string };
    if (parsed && typeof parsed.stars === 'number' && parsed.stars >= 1) {
      await submitAppRatingToCloud(user, parsed.stars, parsed.comment || '');
      localStorage.removeItem(PENDING_RATING_KEY);
    }
  } catch {
    // Keep queued if transient error occurs
  }
}

export async function adminListAppRatings(): Promise<AppRatingRecord[]> {
  const path = 'ratings';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ownerId: String(data.ownerId || ''),
        raterEmail: String(data.raterEmail || ''),
        raterName: String(data.raterName || ''),
        recipientEmail: String(data.recipientEmail || BOOTSTRAP_ADMIN_EMAIL),
        stars: clampInt(Number(data.stars ?? 5), 1, 5),
        comment: String(data.comment || ''),
        createdAtMs:
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
