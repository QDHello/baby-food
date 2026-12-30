// 激励视频广告封装（每页一个实例）：点击时按需拉取并展示、失败降级与回调分发
// 回调：onReward 看完广告；onFallback 广告不可用（无广告位/开发工具/创建失败/无填充/超时）时直接发放；
//       onSkip 中途关闭（不发放）
const LOAD_WAIT_TIMEOUT = 3000; // 点击后等待广告展示的最长时间，超时直接降级发放

function createRewardAd(adUnitId, { onReward, onFallback, onSkip } = {}) {
  let ad = null;
  let unusable = !adUnitId || !wx.createRewardedVideoAd;
  let showing = false;
  let loading = null; // 进行中的 load 请求：复用同一请求，避免并发 load 互相干扰

  // 开发者工具模拟器不支持激励视频（调用会触发基础库 rccEngine 子包报错），按不可用降级
  function isDevtools() {
    try {
      return wx.getSystemInfoSync().platform === 'devtools';
    } catch (err) {
      return false;
    }
  }

  function getAd() {
    if (unusable || isDevtools()) return null;
    if (ad) return ad;
    try {
      const instance = wx.createRewardedVideoAd({ adUnitId });
      if (!instance || typeof instance.onClose !== 'function') {
        unusable = true;
        return null;
      }
      instance.onClose((res) => {
        const watched = res && res.isEnded;
        showing = false;
        if (watched) {
          if (onReward) onReward();
        } else if (onSkip) {
          onSkip();
        }
      });
      instance.onError((err) => {
        console.warn('[reward-ad] error:', err);
      });
      ad = instance;
      return ad;
    } catch (err) {
      console.warn('[reward-ad] create error:', err);
      unusable = true;
      return null;
    }
  }

  function load() {
    const instance = getAd();
    if (!instance) return Promise.reject(new Error('reward ad unavailable'));
    if (!loading) {
      loading = instance.load().then(
        () => {
          loading = null;
        },
        (err) => {
          loading = null;
          throw err;
        }
      );
    }
    return loading;
  }

  function show() {
    if (showing) return;
    const instance = getAd();
    if (!instance) {
      if (onFallback) onFallback();
      return;
    }
    showing = true;

    let settled = false;
    let timer = null;
    const finish = () => {
      settled = true;
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    };
    const fail = () => {
      if (settled) return;
      finish();
      showing = false;
      if (onFallback) onFallback();
    };
    // 点击后再拉取素材，不显示加载提示；3 秒内未展示（含无填充/拉取失败）直接降级发放
    timer = setTimeout(() => {
      timer = null;
      fail();
    }, LOAD_WAIT_TIMEOUT);

    const doShow = () => {
      if (settled) return Promise.reject(new Error('cancelled'));
      return instance.show();
    };
    // 拉取/展示失败时重新拉取一次再展示；仍失败（含无填充）直接降级发放，不拦用户
    load()
      .then(doShow)
      .catch((err) => {
        if (settled) return Promise.reject(err);
        return load().then(doShow);
      })
      .then(() => {
        if (settled) return;
        finish();
      })
      .catch(fail);
  }

  return { show };
}

module.exports = { createRewardAd };
