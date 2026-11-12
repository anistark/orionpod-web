import releases from "./releases.js";

// Features that landed in the app after this release carry a "Next release"
// badge on the site until releases.js lists a newer version. Bump it when the
// next batch of unreleased features goes on the site.
const SHIPPED_AFTER = "0.6.0";

const parts = (version) => version.replace(/-.*$/, "").split(".").map(Number);

const isNewer = (a, b) => {
  for (let i = 0; i < 3; i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
};

const latest = releases.find((r) => r.latest) || releases[0];

export default {
  pending: !isNewer(parts(latest.version), parts(SHIPPED_AFTER)),
};
