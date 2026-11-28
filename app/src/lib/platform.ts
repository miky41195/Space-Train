/**
 * Which system the app runs on, for the few things that differ: features
 * that only the Windows Shell offers, and the default starting folder.
 *
 * Read from the webview's user agent: WebKitGTK on Linux says "Linux",
 * WebView2 on Windows says "Windows". jsdom (the tests) says neither.
 */
function onLinux(): boolean {
	if (typeof navigator === 'undefined') return false;
	const ua = navigator.userAgent;
	return /Linux/.test(ua) && !/Android|jsdom/.test(ua);
}

export const ON_LINUX = onLinux();

/**
 * Mica exists only on Windows 11, which WebView2 reports as platform
 * version 13 or more (Windows 10 reports less).
 */
export async function onWindows11(): Promise<boolean> {
	const data = (navigator as Navigator & { userAgentData?: { getHighEntropyValues(h: string[]): Promise<{ platform?: string; platformVersion?: string }> } }).userAgentData;
	if (!data) return false;
	const v = await data.getHighEntropyValues(['platformVersion']).catch(() => null);
	return v?.platform === 'Windows' && Number(v.platformVersion?.split('.')[0]) >= 13;
}

/** Where a new tab opens when there is nothing better: the system disk. */
export const SYSTEM_ROOT = ON_LINUX ? '/' : 'C:\\';

/**
 * Menu actions that need the Windows Shell: its own context menu,
 * Properties, Open with, run as administrator, show in Explorer.
 */
export const WINDOWS_ONLY: ReadonlySet<string> = new Set([
	'moreOptions',
	'properties',
	'openWith',
	'runAsAdmin',
	'revealInExplorer'
]);
