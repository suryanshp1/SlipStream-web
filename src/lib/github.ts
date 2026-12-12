export interface ReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
}

export interface SlipstreamRelease {
  version: string;
  tagName: string;
  publishedAt: string;
  publishedDateFormatted: string;
  htmlUrl: string;
  dmgUrl: string;
  dmgName: string;
  dmgSizeFormatted: string;
  sha256Url: string;
  sha256Hash: string | null;
  body: string;
  isFallback: boolean;
}

export const REPO_SLUG = 'suryanshp1/SlipStream-app';
export const REPO_URL = `https://github.com/${REPO_SLUG}`;
export const RELEASES_URL = `${REPO_URL}/releases`;
export const HOMEBREW_TAP_URL = 'https://github.com/suryanshp1/homebrew-tap';
export const HOMEBREW_CASK_URL = `${HOMEBREW_TAP_URL}/blob/main/Casks/slipstream.rb`;
export const HOMEBREW_TAP_CMD = 'brew tap suryanshp1/tap && brew install --cask slipstream';
export const HOMEBREW_ONELINE_CMD = 'brew install --cask suryanshp1/tap/slipstream';
export const HOMEBREW_UPGRADE_CMD = 'brew update && brew upgrade --cask slipstream';
export const HOMEBREW_UNINSTALL_CMD = 'brew uninstall --cask slipstream';
export const GATEKEEPER_CMD = 'xattr -cr /Applications/Slipstream.app';

const FALLBACK_VERSION = '1.0.0';
const FALLBACK_SHA256 = '5655ccaffd741cb2f6297453244c69ab9321f5b255c5d8be889ac02f4583bad7';
const FALLBACK_DMG_BYTES = 4977588;

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return 'Apple Silicon DMG';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} MB`;
}

function formatReleaseDate(isoDate: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

function normalizeSha256(raw: string): string | null {
  const token = raw.trim().split(/\s+/)[0] ?? '';
  return /^[0-9a-f]{64}$/i.test(token) ? token.toLowerCase() : null;
}

export async function getLatestRelease(): Promise<SlipstreamRelease> {
  const fallbackTag = `v${FALLBACK_VERSION}`;
  const fallbackDmgName = `Slipstream_${FALLBACK_VERSION}_aarch64.dmg`;
  const fallbackReleaseUrl = `${REPO_URL}/releases/tag/${fallbackTag}`;
  const fallbackDmgUrl = `${REPO_URL}/releases/download/${fallbackTag}/${fallbackDmgName}`;
  const fallbackShaUrl = `${fallbackDmgUrl}.sha256`;
  const fallback: SlipstreamRelease = {
    version: FALLBACK_VERSION,
    tagName: fallbackTag,
    publishedAt: '2026-12-12T11:11:58Z',
    publishedDateFormatted: formatReleaseDate('2026-12-12T11:11:58Z'),
    htmlUrl: fallbackReleaseUrl,
    dmgUrl: fallbackDmgUrl,
    dmgName: fallbackDmgName,
    dmgSizeFormatted: formatBytes(FALLBACK_DMG_BYTES),
    sha256Url: fallbackShaUrl,
    sha256Hash: FALLBACK_SHA256,
    body: '',
    isFallback: true,
  };

  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'SlipStream-web-build',
    };
    const token = process.env.GITHUB_TOKEN;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases/latest`, {
      headers,
    });

    if (!res.ok) {
      return fallback;
    }

    const data = await res.json();
    const tagName: string = data.tag_name ?? `v${FALLBACK_VERSION}`;
    const version = tagName.replace(/^v/, '');
    const assets: ReleaseAsset[] = Array.isArray(data.assets) ? data.assets : [];

    const dmgAsset =
      assets.find((a) => a.name.endsWith('_aarch64.dmg')) ??
      assets.find((a) => a.name.endsWith('.dmg'));
    const shaAsset = assets.find((a) => a.name.endsWith('.dmg.sha256'));

    let sha256Hash: string | null = null;
    if (shaAsset?.browser_download_url) {
      try {
        const shaRes = await fetch(shaAsset.browser_download_url, {
          headers: { 'User-Agent': 'SlipStream-web-build' },
        });
        if (shaRes.ok) {
          sha256Hash = normalizeSha256(await shaRes.text());
        }
      } catch {
        sha256Hash = null;
      }
    }

    const publishedAt: string = data.published_at ?? '';

    const releasesLatestUrl = `${REPO_URL}/releases/latest`;

    return {
      version,
      tagName,
      publishedAt,
      publishedDateFormatted: formatReleaseDate(publishedAt),
      htmlUrl: data.html_url ?? releasesLatestUrl,
      dmgUrl: dmgAsset?.browser_download_url ?? data.html_url ?? releasesLatestUrl,
      dmgName: dmgAsset?.name ?? `Slipstream_${version}_aarch64.dmg`,
      dmgSizeFormatted: dmgAsset ? formatBytes(dmgAsset.size) : 'Apple Silicon DMG',
      sha256Url: shaAsset?.browser_download_url ?? data.html_url ?? releasesLatestUrl,
      sha256Hash,
      body: data.body ?? '',
      isFallback: !dmgAsset,
    };
  } catch {
    return fallback;
  }
}
