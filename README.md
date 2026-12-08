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
- `js/main.js` - menu filtering, product details, mobile navigation and WhatsApp enquiry flow

## Before launch: business details to confirm

1. Confirm the WhatsApp number currently shown in the site (`+234 903 781 5325`) and the correct WhatsApp destination.
2. Replace illustrative stock photography with Dominion Tasty-owned or approved images. The gallery currently says this explicitly.
3. Replace starter menu concepts in `js/products.js` with the real menu, descriptions, portion sizes, prices and availability. No prices or customer metrics have been invented.
4. Confirm service area, delivery/collection arrangements, lead times and event enquiry process.
5. Confirm email and Instagram links in the contact section.
6. Add approved testimonials, chef/team details and business credentials only after they are supplied.
7. Configure the final domain and hosting account under the business owner's control.

## Ordering model

This first version uses a WhatsApp-first enquiry flow. Product enquiries and the catering form open WhatsApp with a prefilled message. It does not collect payment or claim to place a confirmed order. Online checkout can be added once the payment provider, fulfilment process and order management are selected.

## Completion work log

- 2026-12-08: Owner approved continued completion work. Authentic food and event photography will be supplied separately; current images remain temporary visual placeholders.
- 2026-12-08: Refinement work is being carried out on an isolated branch before production deployment.
- 2026-12-08: Synchronised menu filter pressed states, polished gallery dialog controls, and restored keyboard focus when dismissing mobile navigation.
- Approval covers development work. Domain registration, paid hosting and other purchases still require a confirmed domain/provider and cost before any transaction.

## Deployment

The folder can be deployed as a static site to GitHub Pages, Vercel, Netlify or another static host. No build command is needed; the publish directory is the project root.
