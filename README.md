# Dominion Tasty Global Services

A clean, static-first website starter built from scratch. No framework, build step, database or paid service is required to preview it.

## Preview locally

Open `index.html` in a browser, or run a local static server from this folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

- `index.html` - page structure and content
- `css/styles.css` - responsive visual system and layout
- `js/products.js` - starter menu catalogue data
- `js/main.js` - menu filtering, product details, mobile navigation, basket and WhatsApp enquiry flow

## Before launch: business details to confirm

1. Confirm the WhatsApp number currently shown in the site (`+234 903 781 5325`) and the correct WhatsApp destination.
2. Twelve supplied Dominion Tasty photos are optimized as local WebP assets in `assets/` and used across the hero, menu, services and gallery. The gallery currently says this explicitly.
3. Replace starter menu concepts in `js/products.js` with the real menu, descriptions, portion sizes, prices and availability. No prices or customer metrics have been invented.
4. Confirm service area, delivery/collection arrangements, lead times and event enquiry process.
5. Confirm email and Instagram links in the contact section.
6. Add approved testimonials, chef/team details and business credentials only after they are supplied.
7. Configure the final domain and hosting account under the business owner's control.

## Ordering model

This first version uses a WhatsApp-first enquiry flow. Product enquiries and the catering form open WhatsApp with a prefilled message. It does not collect payment or claim to place a confirmed order. Online checkout can be added once the payment provider, fulfilment process and order management are selected.

## Deployment

The folder can be deployed as a static site to GitHub Pages, Vercel, Netlify or another static host. No build command is needed; the publish directory is the project root.


## Current ordering experience

- Customers can browse the illustrative catalogue, add items to a temporary basket, adjust quantities and include preparation notes.
- The basket creates a WhatsApp order enquiry. Dominion Tasty confirms availability, portions, prices, delivery or collection and payment instructions directly with the customer.
- The basket is held in the current browser page only. It is not an order reservation and is cleared when the page is refreshed or closed.
- No online payment is processed or collected by this website.

## Verification

- Playwright browser tests cover the main page, five viewport widths, menu filtering/search, product details, basket interactions, WhatsApp enquiry composition, mobile navigation, gallery dialog, reduced motion, metadata and basic accessibility checks.
- GitHub Actions runs the browser suite for pull requests and uploads reports/screenshots.
- Automated checks are a baseline, not a substitute for final manual device checks and owner approval of contact details and business content.

## Temporary content

The supplied food, bakery, team and catering photographs are now used on the site. Starter catalogue names and descriptions remain provisional until the owner confirms the complete menu, portions, prices and availability. Do not represent the current catalogue as a definitive price list.
