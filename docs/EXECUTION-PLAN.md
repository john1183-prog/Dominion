# Dominion Tasty — Execution Plan

Last updated: 2026-12-08
Repository: https://github.com/john1183-prog/Dominion
Working branch: `audit/phase-0-baseline`
Tracking PR: https://github.com/john1183-prog/Dominion/pull/3
Audit issue: https://github.com/john1183-prog/Dominion/issues/2

## Product goal

Transform Dominion Tasty Global Services into a premium, commercially useful food storefront. Preserve the editorial identity while making food discovery, ordering and catering enquiries straightforward. Treat the current Vercel site as a visual/reference baseline, not as a codebase to patch.

## Locked decisions

- Development and source control: GitHub repository above.
- Existing business assets: available; audit and prioritise authentic approved assets.
- Ordering: hybrid. WhatsApp ordering from day one; architecture prepared for future checkout.
- Engineering: semantic HTML, modern CSS, vanilla ES modules and structured JSON content by default. Add dependencies only where they earn their cost.
- Verification: Playwright visual and workflow checks throughout implementation, not just at the end.
- Hosting: retain Vercel unless evidence favours a better option.
- Never purchase domains or paid services without business-owner approval.
- Never publish invented prices, customer metrics, testimonials, credentials, chef identity, stock photos represented as business work, or unverified contact details.
- Never expose or commit access tokens or credentials.

## Experience direction

Creative concept: **The Art of Taste, The Beauty of Gathering.**

- Warm ivory/cream foundation, deep botanical green, restrained tomato/terracotta accents.
- Editorial serif display typography paired with a clean sans-serif.
- Authentic, appetising food and event photography.
- Signature opening: “THERE'S A STORY WE TELL...”
- Develop a distinctive radial flower/tulip motif and scroll transition using CSS/SVG first. Any 3D asset must be justified by measured performance and visual quality.
- Avoid purple/blue gradients, glassmorphism, generic template layouts, gratuitous animation and scroll-jacking.
- The menu is the commercial engine; storytelling must not obstruct discovery or ordering.

## Screenflow

1. Home/hero: exact opening phrase, brand proposition, Explore menu and Plan an event actions.
2. Food discovery: categories, search, filters and featured dishes.
3. Product detail: authentic image, description, approved price, portion/variation, availability and quantity.
4. Order: shared basket; WhatsApp prefilled order summary available immediately; checkout enabled only after payment/fulfilment workflow is approved.
5. Catering: service types and enquiry flow for occasion, date, guest count and location.
6. Brand proof: story, kitchen/chef (only verified), gallery, approved testimonials and evidence.
7. Contact: WhatsApp, Instagram, email and service area.

## Engineering and quality gates

- Keep production storefront changes off `main` until reviewed.
- Work in small, understandable commits on feature branches.
- After each significant screen/interaction: run Playwright, capture screenshots and inspect at 375x812, 430x932, 768x1024, 1440x900 and 1920x1080.
- Exercise real journeys: navigation, browse/filter/search, product details, variation/quantity, basket, WhatsApp order, catering enquiry, gallery, keyboard and reduced motion.
- Check horizontal overflow, image failures, console errors, internal links, accessible names/focus, SEO metadata, image sizes and loading performance.
- Fix observed defects before expanding scope.
- Final release: responsive QA, accessibility review, performance/SEO pass, deployment preview review, production smoke test and owner handover.

## Current baseline findings

The starter storefront is a small static HTML/CSS/vanilla-JS site with six illustrative catalogue entries. It has editorial hero/story, menu category filters and search, product detail dialog, services, decorative flower section, gallery, contact form and WhatsApp links.

Known gaps:
- Catalogue entries are explicitly illustrative, not approved business menu data.
- No product variations, quantity controls, shared basket or real checkout.
- Menu prices are “Price on enquiry”; retain until approved pricing is supplied.
- WhatsApp destination currently hardcoded as `2349037815325`; it is unverified and must not be treated as confirmed.
- Current photos are external stock/illustrative imagery; gallery disclaimer acknowledges this. Replace with authentic approved business assets.
- Gallery has no lightbox yet.
- Brand logo appears to be a text/mark treatment; confirm actual logo assets.
- Chef identity, testimonials and numerical trust claims are not verified.
- Need verify footer, all asset paths, external image reliability, SEO, and current deployed Vercel reference.
- No custom domain purchase or production launch authorised yet.

## Progress log

### Phase 0 — Browser verification baseline (in progress)

- Added pinned Playwright dev dependency and config.
- Added browser tests for core page, five viewport screenshots/overflow, menu filtering/search, product detail dialog, mobile navigation, catering enquiry and reduced-motion.
- Added GitHub Actions Chromium workflow and artifact upload.
- Improved mobile navigation: accessible label resets when closed; Escape closes menu and restores focus.
- CI first passed environment setup and ran 11 tests: 9 passed, 2 failed.
  - Menu search assertion used `cake`, which does not occur in the actual illustrative product name/description. Updated to `celebration`.
  - Catering form opens `api.whatsapp.com/send/?phone=...`, not `wa.me`; updated assertion to match observed URL.
- Latest test-only fixes are on this branch. Re-run CI and resolve any remaining failures before accepting the baseline.
- Screenshots/artifacts from the first run are retained in GitHub Actions run 48164906700. The CI artifact is available from that run.
- The browser suite has not yet been confirmed green.
- Do not claim manual visual review until screenshots have actually been inspected.

## Next execution sequence

1. Re-run and get Phase 0 Playwright checks green; inspect the screenshot artifact.
2. Record a concise visual audit of existing screens and prioritize changes by conversion impact.
3. Audit all current assets and identify which are genuine business assets versus illustrative stock.
4. Establish design tokens and implement the hero/navigation visual refinement.
5. Prototype the flower transition and verify reduced-motion/mobile/performance fallbacks.
6. Build a robust product data schema and menu/product UI including options, quantities and basket. Keep all unknown prices/availability explicit.
7. Implement distinct WhatsApp meal-order and catering-enquiry messages.
8. Add accessible gallery lightbox and improve services/story/chef/trust sections using approved assets/content.
9. Complete accessibility, SEO, performance and cross-viewport regression checks.
10. Review domain availability/pricing and hosting costs; request approval before purchase.
11. Deploy, configure DNS/HTTPS, test production and hand over owner-controlled accounts and editing guide.

## Blockers requiring owner input only when reached

- Approved authentic logo, food/event photographs and any brand files not already in the repo.
- Confirmed WhatsApp number and business service area.
- Approved menu, product names, prices, sizes/portions, options and availability.
- Delivery/collection rules, lead times and cancellation policies.
- Verified chef/profile, testimonials, business history and trust metrics.
- Payment provider and fulfilment/order-management rules before activating checkout.
- Business-owner approval and payment method for paid domain/hosting purchases.
