---
name: responsive-screen-checks
description: Test a website or web app at the screen sizes people in Australia really use (top 20 phones, top 20 tablets, foldables, laptops) and add a pull request check that fails on layout problems. Use when building or changing any web page or front end, choosing which screen sizes or breakpoints to test, checking that a site is responsive or mobile friendly, or setting up CI for a website. Triggers on requests like "test this on all devices", "does this work on mobile", or "add screen size checks to PRs".
---

# Responsive Screen Checks

Makes sure a site is usable on the screens people really use, and keeps it that way with a check on every pull request.

Needs Node 20 or later and `playwright-core` with its Chromium and WebKit browsers. The pull request check needs GitHub Actions.

| File | What it is |
|---|---|
| `assets/screens.json` | 54 sizes. Each row: width, height, kind, make, tier, share %, devices, and 1 if the browser bars are already taken off |
| `assets/screens.js` | The check. Apple sizes run in WebKit (Safari's engine), the rest in Chromium |
| `assets/screens.yml` | GitHub Actions workflow |

## What to know about the sizes

- Sizes are CSS pixels, the units a page is laid out in. Never use the pixel count on the box: a Galaxy S26 Ultra is 1440 x 3120 on paper and 384 x 832 to a web page.
- The browser's bars take about 160px of a phone's height, so the check uses less height than the screen has.
- Shares are StatCounter, Australia, September to November 2026, as a % of that device type's page views. Device names and price tiers are our own mapping, so treat them as a guide.
- 414 x 896 is overstated. Newer iPhones on iOS 26 and later probably report it to hide their model. Keep testing the newer iPhone sizes even though their shares look small.
- Phones run 320 to 440 wide. The narrowest common layout is 360, folded phones are about 344, and 320 covers old iPhones and people who use larger text.
- Refresh the list if it's more than a year old: open <https://gs.statcounter.com/screen-resolution-stats/mobile/australia> (and `/tablet/australia`) in a browser and use its CSV download, which has the top 20. The page itself shows only six. For a site aimed at another country, get that country's list.

## Quick manual set

When there's no time for the full list, look at: 320x568, 360x780, 384x832, 390x844, 440x956, 344x882 (Fold folded), 669x951 (iPhone Duo open), 844x390 (phone sideways), 768x1024, 820x1180, 1180x688, 1440x900.

## Adding the check to a project

1. Read the project's own rules first (AGENTS.md or CLAUDE.md, brand guide, existing tests). If it already has size tests, extend them instead of adding a second set, and keep one list of sizes.
2. Copy `screens.json` and `screens.js` into the project's `tests/` folder. Add `playwright-core` pinned to an exact version and commit the lock file.
3. Fill in the project parts at the top of `screens.js`:
   - `PAGES`: every page or route that matters.
   - `BLOCK`: outside sites, payment pages and form endpoints. A test must never send a real message, booking or payment.
   - `BUTTONS`: add the project's button classes, so links styled as buttons need 44px.
   - `journeys()`: the site's main action, its menus and its pop-ups. For each pop-up, open it, run `layout('#its-id')`, check that every control can be reached, then close it. Check that the main action is on screen wherever a visitor might stop scrolling, and that fixed bars don't cover more than half the screen. Tables that must not scroll sideways need their own check here, because the general one allows scrolling areas.
4. If the page shows changing text such as opening hours, freeze the clock with `page.clock.setFixedTime()` at the moment the text is longest.
5. Serve the site, then run `node screens.js`. Look at some screenshots too, because a check can pass on an ugly page.
6. Prove it can fail. Break the CSS on purpose in a copy (a wide button, a tiny close button, 11px text, a missing image) and confirm each one is caught.
7. Copy `screens.yml` to `.github/workflows/`, adjusted to how the project builds and serves the site. Check that the action versions are current. Watch the first run, because that's often the first time Safari's engine is used.
8. Follow the project's own rules for branches, pull requests and merging. The check can only block a merge if branch protection is on, which a free private GitHub repo can't enforce.

Without WebKit on the machine, use `ENGINE=chromium` locally and let GitHub run the Safari sizes. WebKit is close to Safari on an iPhone but isn't a real iPhone, so still try big changes on a real phone.

A run takes a few minutes. On a free GitHub plan, private repos share a monthly allowance of roughly 2,000 Linux minutes.
