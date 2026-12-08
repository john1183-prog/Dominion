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
- Existing business assets: none found in the current repository tree; request and audit authentic approved assets before launch.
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
- Full-page screenshot tests explicitly reveal animation targets and decode lazy images for deterministic captures; a separate interaction test verifies that scrolling triggers IntersectionObserver reveals.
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
- No custom domain purchase or production launch authorised yet.

### Visual audit of captured baseline

The five viewport captures confirm the overall editorial direction and responsive composition are in place. Desktop and mobile layouts have no detected horizontal overflow in the automated checks. The hero, menu cards, service split, flower motif and CTA establish a coherent visual system.

The first full-page captures exposed a test-fixture problem: below-the-fold sections appeared blank because screenshots did not trigger IntersectionObserver reveals and native lazy-loaded images. This was not a production rendering defect. The screenshot helper now explicitly reveals animated sections and eagerly decodes images before capture. The refreshed artifact has been inspected at 375px and 1440px (and captures exist for 430px, 768px and 1920px). The gallery and contact form render correctly in the refreshed captures; no horizontal overflow was detected.

Priority visual/product improvements:
1. Replace illustrative photography with approved business-owned assets before launch.
2. Add product variations/portion choices when the approved menu is supplied.
3. Add an accessible gallery lightbox and refine spacing/typography after the next visual pass.
4. Replace the text logo treatment when approved logo files are located.
5. Review and verify all business copy, service coverage and contact destinations before launch.

## Progress log

### Phase 0 — Browser verification baseline

- Added pinned Playwright dev dependency and config.
- Added tests for core page, five viewport screenshots/overflow, menu filtering/search, product detail dialog, mobile navigation, catering enquiry and reduced-motion.
- Added GitHub Actions Chromium workflow and artifact upload.
- Improved mobile navigation: accessible label resets when closed; Escape closes menu and restores focus.
- Corrected two test assumptions: menu search now uses an actual catalogue term; catering form assertion matches the observed WhatsApp API URL.
- GitHub Actions run **48165415536** completed successfully: **11 tests passed**. Job logs confirm all tests and artifact upload succeeded.
- Downloaded and inspected the first screenshot artifact. The visual composition is coherent at mobile and desktop widths; the full-page lazy-load/reveal capture issue was identified and addressed in the test helper.
- Updated `tests/storefront.spec.js` to reveal animated sections and eagerly decode images before full-page screenshots.
- Runs **48166080560** and **48166401271** passed all 11 tests. The latest refreshed artifact from run 48166401271 was downloaded and visually inspected at 375px and 1440px; captures are retained for all five viewport sizes.
- Full-page captures now include the gallery and contact form. The earlier whitespace was a screenshot-fixture issue, not a confirmed storefront defect. Phase 0 browser and visual baseline is accepted.
- Production `main` and the deployed Vercel site remain untouched.

### Phase 1 — Ordering foundation and responsive visual verification

- Added product quantity and preparation notes to the product detail dialog.
- Added a shared in-memory basket with quantity adjustment, line removal, accessible item counts and a disabled empty-state CTA.
- Added a WhatsApp order summary that separates meal ordering from the catering enquiry form and clearly asks the business to confirm portions, availability, pricing and fulfilment. No payment is collected.
- Kept all catalogue entries explicitly illustrative and all prices as “Price on enquiry”.
- Removed the unverified “Lagos, Nigeria” location claim from the announcement strip; business service area remains an owner-confirmation item.
- Added end-to-end coverage for basket editing/order composition and for scroll-triggered reveal behaviour.
- Current browser suite: **13 tests passed** on Chromium. Latest run **48170540766** completed successfully; responsive screenshots and test report were uploaded.
- Downloaded and visually inspected the 375px mobile and 1440px desktop full-page captures. The editorial composition is consistent across both; the five viewport checks report no horizontal overflow.
- Screenshot capture now explicitly reveals animation targets and decodes lazy-loaded images; a separate test exercises the real scroll-triggered reveal. This avoids confusing a full-page screenshot limitation with a storefront rendering defect.
- The current repository contains no authentic local business photography or logo assets. External images remain clearly disclosed as illustrative and must be replaced before launch.
- The main branch and deployed Vercel site remain untouched.

## Next execution sequence

1. Audit supplied business assets when available; the current repository has no authentic local photography or logo directory.
2. Establish/clean design tokens and refine hero/navigation details based on the five viewport captures.
3. Prototype the flower transition and verify reduced-motion/mobile/performance fallbacks.
4. Add product options/portions to the catalogue model once approved menu data is supplied.
5. Add an accessible gallery lightbox and improve story/services content only with verified business facts.
6. Complete accessibility, SEO, image reliability and performance checks.
7. Review domain availability/pricing and hosting costs; request approval before purchase.
8. Deploy, configure DNS/HTTPS, test production and hand over owner-controlled accounts and editing guide.

## Blockers requiring owner input only when reached

- Approved authentic logo, food/event photographs and any brand files not already in the repo.
- Confirmed WhatsApp number and business service area.
- Approved menu, product names, prices, sizes/portions, options and availability.
- Delivery/collection rules, lead times and cancellation policies.
- Verified chef/profile, testimonials, business history and trust metrics.
- Payment provider and fulfilment/order-management rules before activating checkout.
- Business-owner approval and payment method for paid domain/hosting purchases.
