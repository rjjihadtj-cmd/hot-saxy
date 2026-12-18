/**
 * Adsterra Ad Unit Configurations & Smartlink constant
 */

export const ADSTERRA_SMARTLINK = "https://directyp.org/4/bded31630d06e8f0eac1ae7313e7bc9b";

export interface AdBannerConfig {
  key: string;
  width: number;
  height: number;
  scriptUrl: string;
  label: string;
  responsive?: boolean;
}

export const AD_BANNER_UNITS: Record<string, AdBannerConfig> = {
  banner300x250: {
    key: "67381be2a4758834626383a49b293574",
    width: 300,
    height: 250,
    scriptUrl: "https://bancadeltempoidea.org/22/67381be2a4758834626383a49b293574",
    label: "Sponsored 300x250 Banner",
  },
  banner728x90: {
    key: "978365e157fdd68b037ebb2e22fd3e4d",
    width: 728,
    height: 90,
    scriptUrl: "https://bancadeltempoidea.org/22/978365e157fdd68b037ebb2e22fd3e4d",
    label: "Sponsored 728x90 Leaderboard",
  },
  banner320x50: {
    key: "772aca16819db028abc096f832272843",
    width: 320,
    height: 50,
    scriptUrl: "https://bancadeltempoidea.org/22/772aca16819db028abc096f832272843",
    label: "Sponsored 320x50 Mobile Banner",
  },
  banner160x600: {
    key: "ff1d7a0c6e247d8893daa4a2b1c63f73",
    width: 160,
    height: 600,
    scriptUrl: "https://bancadeltempoidea.org/22/ff1d7a0c6e247d8893daa4a2b1c63f73",
    label: "Sponsored 160x600 Skyscraper",
  },
  banner160x300: {
    key: "a4ad21ef8a9b28366d45bc899b3c80d3",
    width: 160,
    height: 300,
    scriptUrl: "https://bancadeltempoidea.org/22/a4ad21ef8a9b28366d45bc899b3c80d3",
    label: "Sponsored 160x300 Rectangle",
  },
  banner468x60: {
    key: "e87ada30cf8b03235fe4679471f673ad",
    width: 468,
    height: 60,
    scriptUrl: "https://bancadeltempoidea.org/22/e87ada30cf8b03235fe4679471f673ad",
    label: "Sponsored 468x60 Banner",
  },
};

export const NATIVE_BANNER_UNIT = {
  key: "8aa0a88b54dbad9c3b77936529484738",
  scriptUrl: "https://bancadeltempoidea.org/21/8aa0a88b54dbad9c3b77936529484738",
  containerId: "container-8aa0a88b54dbad9c3b77936529484738",
};
