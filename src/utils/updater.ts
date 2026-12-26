import AsyncStorage from '@react-native-async-storage/async-storage';

export const APP_VERSION = '1.1.0';
export const GITHUB_REPO_URL = 'https://github.com/kriyus-del/ehliyetling';
export const GITHUB_RELEASES_URL = 'https://github.com/kriyus-del/ehliyetling/releases/latest';
const GITHUB_LATEST_API = 'https://api.github.com/repos/kriyus-del/ehliyetling/releases/latest';
const LAST_CHECK_KEY = '@ehliyetling_last_update_check_ms';
const AUTO_CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // 6 hours

export interface UpdateCheckResult {
  status: 'update_available' | 'up_to_date' | 'error';
  currentVersion: string;
  latestVersion?: string;
  releaseTitle?: string;
  releaseNotes?: string;
  downloadUrl?: string;
  errorMessage?: string;
}

/**
 * Compares two semver strings like "1.0.2" vs "1.1.0".
 * Returns > 0 if `a > b`, 0 if equal, < 0 if `a < b`.
 */
export function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] ?? 0;
    const db = pb[i] ?? 0;
    if (da !== db) return da - db;
  }
  return 0;
}

export async function checkForGitHubUpdate(): Promise<UpdateCheckResult> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);

  try {
    const res = await fetch(GITHUB_LATEST_API, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'Ehliyetling-Android',
      },
      signal: controller.signal,
    });

    if (!res.ok) {
      return {
        status: 'error',
        currentVersion: APP_VERSION,
        errorMessage: `Sunucu yanıt vermedi (HTTP ${res.status}).`,
      };
    }

    const data = await res.json();
    const rawTag: string = data?.tag_name ?? '';
    const latestVersion = rawTag.replace(/^v/i, '') || APP_VERSION;

    const apkAsset = Array.isArray(data?.assets)
      ? data.assets.find(
          (a: any) =>
            typeof a?.name === 'string' && a.name.toLowerCase().endsWith('.apk')
        )
      : null;

    const downloadUrl: string =
      apkAsset?.browser_download_url || data?.html_url || GITHUB_RELEASES_URL;

    if (compareSemver(latestVersion, APP_VERSION) > 0) {
      return {
        status: 'update_available',
        currentVersion: APP_VERSION,
        latestVersion,
        releaseTitle: data?.name || `v${latestVersion}`,
        releaseNotes: typeof data?.body === 'string' ? data.body.trim() : '',
        downloadUrl,
      };
    }

    return {
      status: 'up_to_date',
      currentVersion: APP_VERSION,
      latestVersion,
    };
  } catch {
    return {
      status: 'error',
      currentVersion: APP_VERSION,
      errorMessage: 'İnternet bağlantısı yok veya GitHub’a ulaşılamadı.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Silent background update check: runs at most once every 6 hours,
 * fails silently when offline, and returns update info only when a newer release exists.
 */
export async function autoCheckForGitHubUpdate(): Promise<UpdateCheckResult | null> {
  try {
    const raw = await AsyncStorage.getItem(LAST_CHECK_KEY);
    const lastMs = raw ? parseInt(raw, 10) : 0;
    if (lastMs && Date.now() - lastMs < AUTO_CHECK_INTERVAL_MS) {
      return null;
    }
    const result = await checkForGitHubUpdate();
    if (result.status !== 'error') {
      await AsyncStorage.setItem(LAST_CHECK_KEY, String(Date.now()));
    }
    return result.status === 'update_available' ? result : null;
  } catch {
    return null;
  }
}
