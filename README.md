# Dominion Tasty Global Services

A static-first catalogue and brand website for Dominion Tasty. No framework, build step, database or paid service is required to preview it.

## Preview locally

Open `index.html` in a browser, or run a local static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Project structure

- `index.html` - page structure and business content
- `css/styles.css` - responsive visual system and layout
- `js/products.js` - catalogue entries and supplied-photo gallery
- `js/main.js` - catalogue filtering, search, product details, gallery, mobile navigation and WhatsApp enquiries

## Catalogue and photography

- The catalogue currently contains 12 selections across meals, small chops, bakery and catering.
- All catalogue and gallery photography comes from assets already supplied in this repository by Dominion Tasty.
- Product cards use the existing preview images; product details and gallery viewing use the existing full-size companions.
- No external stock photographs or generated images have been introduced.
- No prices are displayed. Product enquiries open WhatsApp with the selected item named in the message.
- Catalogue descriptions are based on what is visibly represented in the supplied photographs. The owner should confirm final product names, descriptions and availability before treating this as the definitive menu.

## Contact and ordering

The site is a catalogue, not a checkout system. It does not collect payment or confirm an order. Visitors can enquire about a catalogue selection or use the catering enquiry form to start a WhatsApp conversation.

The current WhatsApp destination in `js/main.js` and `index.html` is `+234 903 781 5325`. This number still requires confirmation by the business owner before launch. Email and Instagram links are configured in the contact section.

## Before final launch

1. Confirm the WhatsApp destination and business contact details.
2. Confirm product names, descriptions, categories and current availability.
3. Confirm service area, delivery/collection arrangements and event enquiry process.
4. Add approved logo, chef/team details, testimonials and business credentials only when supplied.
5. Configure the final domain and hosting account under the business owner's control.

## Verification

Playwright browser tests cover the brand opening, all 12 catalogue selections, category filters, search, product detail enquiries, all gallery photographs, five responsive viewport sizes, mobile navigation, reduced motion, the flower layering and basic accessibility checks.

Run the suite with:

```bash
npm install
npx playwright install chromium
npm run test:e2e
```

Automated checks are a baseline, not a substitute for final manual device checks and owner approval of business content.
