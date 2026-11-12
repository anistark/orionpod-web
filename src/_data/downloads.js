import latest from "./latestRelease.js";

const assetsFor = (platform) =>
  latest.assets.filter((a) => (a.platform || "macos") === platform);

const megabytes = (asset) =>
  parseFloat(String(asset.size).replace(/[^\d.]/g, ""));

const describe = (asset, label) =>
  asset && {
    label,
    url: asset.url,
    size: asset.size,
    format: asset.format || "DMG",
    filename: asset.filename,
  };

// The latest release's main download for an OS: the first asset listed for it.
const main = (platform, label) => describe(assetsFor(platform)[0], label);

// Its smallest download, for the size figures on the homepage.
const smallest = (platform, label) =>
  describe(
    assetsFor(platform).sort((a, b) => megabytes(a) - megabytes(b))[0],
    label,
  );

export default {
  macos: main("macos", "macOS"),
  windows: main("windows", "Windows"),
  linux: main("linux", "Linux"),
  sizes: [
    smallest("macos", "macOS"),
    smallest("windows", "Windows"),
    smallest("linux", "Linux"),
  ].filter(Boolean),
};
