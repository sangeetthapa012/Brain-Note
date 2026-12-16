export interface NetworkSpeedProfile {
  /** Whether an active internet connection responded */
  online: boolean;
  /** Measured or estimated round-trip latency in ms */
  rttMs: number;
  /** Measured or estimated throughput in Mbps */
  downlinkMbps: number;
  /** Classified connection tier */
  tier: 'fast' | 'medium' | 'slow' | 'very-slow' | 'offline';
  /** Duration for Stage 1 (Studio logo) in ms */
  studioDurationMs: number;
  /** Target minimum duration for Stage 2 (Game logo progress bar) in ms */
  gameLoadDurationMs: number;
}

const OFFLINE_READY_KEY = 'brainnote_offline_ready_v1';

export function hasCompletedFirstOnlineSetup(): boolean {
  try {
    return window.localStorage.getItem(OFFLINE_READY_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markFirstOnlineSetupDone(): void {
  try {
    window.localStorage.setItem(OFFLINE_READY_KEY, 'true');
  } catch {
    // Ignore storage quota errors
  }
}

interface NetworkInformationLike {
  effectiveType?: string;
  downlink?: number;
  rtt?: number;
}

function getNavigatorConnection(): NetworkInformationLike | undefined {
  if (typeof navigator === 'undefined') return undefined;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  return nav.connection ?? nav.mozConnection ?? nav.webkitConnection;
}

/**
 * Verifies live internet connectivity for online-only actions (such as loading ads
 * or completing first-time app setup). Uses a NetworkOnly query param bypassed by SW.
 */
export async function checkLiveInternetConnection(): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return false;
  }
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`/?adcheck=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

/**
 * Measures real connection speed using a lightweight same-origin probe
 * combined with the browser's Network Information API when available.
 */
export async function measureNetworkSpeed(): Promise<NetworkSpeedProfile> {
  const conn = getNavigatorConnection();

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return {
      online: false,
      rttMs: 1200,
      downlinkMbps: 0,
      tier: 'offline',
      studioDurationMs: 1100,
      gameLoadDurationMs: 1400,
    };
  }

  let measuredRtt = conn?.rtt && conn.rtt > 0 ? conn.rtt : 120;
  let measuredMbps = conn?.downlink && conn.downlink > 0 ? conn.downlink : 8;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 3500);

  try {
    const start = performance.now();
    const res = await fetch(`/?netprobe=${Date.now()}`, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error('Probe failed');
    }
    const text = await res.text();
    const elapsedMs = Math.max(12, performance.now() - start);
    const bytes = Math.max(1024, new Blob([text]).size);

    const probeMbps = (bytes * 8) / (elapsedMs / 1000) / 1_000_000;
    measuredRtt = elapsedMs;

    if (conn?.downlink && conn.downlink > 0) {
      measuredMbps = Math.min(conn.downlink, Math.max(probeMbps * 4, 0.2));
    } else {
      measuredMbps = probeMbps;
    }
  } catch {
    window.clearTimeout(timeoutId);
    return {
      online: false,
      rttMs: 1500,
      downlinkMbps: 0,
      tier: 'offline',
      studioDurationMs: 1100,
      gameLoadDurationMs: 1500,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }

  const effectiveType = conn?.effectiveType;

  if (
    effectiveType === 'slow-2g' ||
    effectiveType === '2g' ||
    measuredRtt > 700 ||
    measuredMbps < 0.45
  ) {
    return {
      online: true,
      rttMs: measuredRtt,
      downlinkMbps: measuredMbps,
      tier: 'very-slow',
      studioDurationMs: 1850,
      gameLoadDurationMs: 4200,
    };
  }

  if (effectiveType === '3g' || measuredRtt > 260 || measuredMbps < 1.8) {
    return {
      online: true,
      rttMs: measuredRtt,
      downlinkMbps: measuredMbps,
      tier: 'slow',
      studioDurationMs: 1550,
      gameLoadDurationMs: 2900,
    };
  }

  if (measuredRtt > 110 || measuredMbps < 5) {
    return {
      online: true,
      rttMs: measuredRtt,
      downlinkMbps: measuredMbps,
      tier: 'medium',
      studioDurationMs: 1250,
      gameLoadDurationMs: 1850,
    };
  }

  return {
    online: true,
    rttMs: measuredRtt,
    downlinkMbps: measuredMbps,
    tier: 'fast',
    studioDurationMs: 1000,
    gameLoadDurationMs: 1150,
  };
}
