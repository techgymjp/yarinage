// Google AdMob 広告（Android アプリのときだけ動く。Web 版では何もしない）
// 場面の決まり：バナーはトップ・遊び方・ポーズ・結果だけ。全画面広告は、遊び始める・トップへ戻る・再開・もう一度のたび。
// リワードは、記録なしになった1投を投げ直すときだけ。
import { sleep } from './audio.js';
const UNITS = {
  // Google 公式のテスト用広告ユニット
  test: { interstitial: 'ca-app-pub-3940256099942544/1033173712', rewarded: 'ca-app-pub-3940256099942544/5224354917', banner: 'ca-app-pub-3940256099942544/9214589741' },
  // 本番。空の種類は出さない（AdMob で作った広告ユニット ID をここに入れる）
  production: { interstitial: 'ca-app-pub-6411535997477460/3613101351', rewarded: 'ca-app-pub-6411535997477460/7360774672', banner: 'ca-app-pub-6411535997477460/7552346367' }
};
const RETRY_MS = 20000; // 読み込みに失敗したら少し待って再挑戦する
const cap = window.Capacitor;
export const native = !!cap?.isNativePlatform?.();
export const plugin = name => native ? cap.Plugins?.[name] ?? null : null;
const AdMob = plugin('AdMob'), testing = window.AD_MODE !== 'production', ids = UNITS[testing ? 'test' : 'production'];

let ready = false, showing = false, privacy = false;
const waiters = {}, slots = {
  inter: { id: ids.interstitial, loaded: false, pending: null, load: () => AdMob.prepareInterstitial({ adId: ids.interstitial, isTesting: testing }) },
  reward: { id: ids.rewarded, loaded: false, pending: null, load: () => AdMob.prepareRewardVideoAd({ adId: ids.rewarded, isTesting: testing }) }
};
function prepare(kind) { // 読み込めたら true になる Promise
  const s = slots[kind];
  if (!ready || !s.id) return Promise.resolve(false);
  if (s.loaded) return Promise.resolve(true);
  return s.pending ??= s.load().then(() => s.loaded = true).catch(() => { setTimeout(() => prepare(kind), RETRY_MS); return false; }).finally(() => { s.pending = null; });
}
const loadedWithin = (kind, ms) => slots[kind].loaded ? Promise.resolve(true) : Promise.race([prepare(kind), new Promise(r => setTimeout(() => r(false), ms))]);
function finish(kind, result) {
  if (!waiters[kind]) return;
  showing = false; sleep(false);
  const w = waiters[kind]; waiters[kind] = null; w(result); setTimeout(updateBanner, 80); // 次の画面に変わってから、バナーを出すか決める
}
function open(kind, go) {
  showing = true; slots[kind].loaded = false; updateBanner(); sleep(true);
  return new Promise(ok => { waiters[kind] = r => { prepare(kind); ok(r); }; go().catch(() => finish(kind, false)); });
}

/* ---- バナー ---- */
let wanted = false, created = false, visible = false, height = 0;
const space = () => document.documentElement.style.setProperty('--banner-h', (visible ? height : 0) + 'px');
function updateBanner() {
  if (!AdMob || !ready || !ids.banner) return;
  const want = wanted && !showing; if (want === visible) return;
  visible = want; space();
  if (want && !created) { created = true; AdMob.showBanner({ adId: ids.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: testing }).catch(() => { created = visible = false; space(); }); }
  else if (want) AdMob.resumeBanner().catch(() => {}); else AdMob.hideBanner().catch(() => {});
}
export function setBanner(on) { wanted = on; updateBanner(); }

/** 全画面広告。閉じられたら進む。読み込めていなければ、出さずにすぐ進む */
export const showInterstitial = async () => { if (AdMob && ready && slots.inter.loaded && !showing) await open('inter', () => AdMob.showInterstitial()); };
/** リワード広告を出せるか */
export const canReward = () => !!AdMob && ready && slots.reward.loaded && !showing;
/** 最後まで見たときだけ true */
export async function showRewarded() {
  if (!AdMob || showing || !ready || !await loadedWithin('reward', 8000)) return false;
  return open('reward', () => AdMob.showRewardVideoAd());
}
export const isShowing = () => showing;
export const privacyRequired = () => privacy;
export const showPrivacyOptions = () => AdMob?.showPrivacyOptionsForm().catch(() => {});

async function init() {
  try { await AdMob.initialize({ initializeForTesting: testing }); } catch { return; }
  // EU・英国などで必要な同意確認。確認自体が失敗したときは、同意のいらない地域とみなして続ける
  try {
    let c = await AdMob.requestConsentInfo();
    if (c.status === 'REQUIRED' && c.isConsentFormAvailable) c = await AdMob.showConsentForm();
    ready = c.canRequestAds !== false; privacy = c.privacyOptionsRequirementStatus === 'REQUIRED';
  } catch { ready = true; }
  let rewarded = false; const on = (n, f) => AdMob.addListener(n, f);
  on('bannerAdSizeChanged', i => { height = i?.height || 0; space(); }); on('bannerAdFailedToLoad', () => { height = 0; space(); });
  on('interstitialAdDismissed', () => finish('inter')); on('interstitialAdFailedToShow', () => finish('inter'));
  on('onRewardedVideoAdShowed', () => { rewarded = false; }); on('onRewardedVideoAdReward', () => { rewarded = true; });
  on('onRewardedVideoAdDismissed', () => finish('reward', rewarded)); on('onRewardedVideoAdFailedToShow', () => finish('reward', false));
  prepare('inter'); prepare('reward'); updateBanner();
}
export const initDone = AdMob ? init() : Promise.resolve();
