/**
 * Adsterra Ad Unit Configurations & Smartlink constant (Updated with new units)
 */

export const ADSTERRA_SMARTLINK = "https://directyp.org/4/360e41e53d8bba2e2e37f01c956163b3";

export interface AdBannerConfig {
  key: string;
  width: number;
  height: number;
  scriptUrl: string;
  label: string;
}

export const AD_BANNER_UNITS: Record<string, AdBannerConfig> = {
  banner728x90: {
    key: "c0dae4f0660b94b98864800b7a4d9de5",
    width: 728,
    height: 90,
    scriptUrl: "https://bancadeltempoidea.org/22/c0dae4f0660b94b98864800b7a4d9de5",
    label: "Sponsored 728x90 Leaderboard",
  },
  banner320x50: {
    key: "b3a6c5d096806ae934e96e60be1b4d68",
    width: 320,
    height: 50,
    scriptUrl: "https://bancadeltempoidea.org/22/b3a6c5d096806ae934e96e60be1b4d68",
    label: "Sponsored 320x50 Mobile Banner",
  },
  banner160x600: {
    key: "eeebcbe526fe9a12172909e255a36c9a",
    width: 160,
    height: 600,
    scriptUrl: "https://bancadeltempoidea.org/22/eeebcbe526fe9a12172909e255a36c9a",
    label: "Sponsored 160x600 Skyscraper",
  },
  banner160x300: {
    key: "d9866dc8535d3e0a84a338a4083baf90",
    width: 160,
    height: 300,
    scriptUrl: "https://bancadeltempoidea.org/22/d9866dc8535d3e0a84a338a4083baf90",
    label: "Sponsored 160x300 Rectangle",
  },
  banner300x250: {
    key: "9500939b82fa033d544f30475f8dd2c6",
    width: 300,
    height: 250,
    scriptUrl: "https://bancadeltempoidea.org/22/9500939b82fa033d544f30475f8dd2c6",
    label: "Sponsored 300x250 Banner",
  },
  banner468x60: {
    key: "44fbdd09c11c7189a4cbe0db31e56ada",
    width: 468,
    height: 60,
    scriptUrl: "https://bancadeltempoidea.org/22/44fbdd09c11c7189a4cbe0db31e56ada",
    label: "Sponsored 468x60 Banner",
  },
};

export const NATIVE_BANNER_UNIT = {
  key: "7d671685a2540e296d55ff8b58eba650",
  scriptUrl: "https://bancadeltempoidea.org/21/7d671685a2540e296d55ff8b58eba650",
  containerId: "container-7d671685a2540e296d55ff8b58eba650",
};
