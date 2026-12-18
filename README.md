# SATTVA ESCAPES — Travel, Heritage & Culture Platform

Static multi-page site (HTML5, CSS3, vanilla JS) + **Supabase** (Auth, Postgres, Row Level Security). The original design lives on in `index.html` and `css/style.css`.

**Agency contact (config.js):** sattvaescapes.travel@gmail.com · +91 6265526198 — shown in the footer, Contact, About, Travel Guide and package enquiry panel (the header has no contact bar) as `mailto:` / `tel:` links. No other contact or office address is used.

## Pages (all live)
Home · Destinations · Heritage Explorer · Cities · States (+ state pages) · Culture · Festivals · Food · Experiences (+ Adventure, Wildlife, Spiritual) · Interactive Map · Packages · Package Details · Trip Planner · Travel Guide · Stories/Blog · About · Contact · FAQ · Sign In/Up/Forgot · Dashboard · My Bookings & Enquiries · Saved · Profile · Admin.
Detail pages are **dynamic routes** driven by the database: `place.html?slug=khajuraho`, `state.html?slug=rajasthan`, `experience.html?slug=spiritual`, `package.html?slug=…`. There are no duplicated static pages.

## Setup
1. Create a Supabase project. In SQL Editor run, in order: `supabase/schema.sql`, `supabase/seed.sql`, `supabase/schema_v2.sql`, `supabase/seed_v2.sql`, `supabase/schema_v3.sql` (adds `state`, `duration_label`, `best_months`, `suited_for`) and `supabase/seed_v3.sql` (the 50 package records).
2. Put the project URL and **anon** key in `js/config.js` (never the service-role key). Auth → URL Configuration: add your site URL plus `signin.html` and `profile.html`; keep email confirmation ON.
3. Register, verify email, then make yourself admin:
   `update profiles set role='admin' where id=(select id from auth.users where email='sattvaescapes.travel@gmail.com');`
4. Without keys the site runs read-only from bundled seed data (destinations, packages); sign-in, forms, saving and admin show a "needs backend" notice.
5. `WHATSAPP` in `config.js` is empty on purpose. Set it (digits only, `916265526198`) **only after confirming the number is WhatsApp-enabled**; the floating button then appears.

## What is seeded — and what is not
Seeded: 16 states, 80 places (your Madhya Pradesh, Rajasthan, Uttar Pradesh, Maharashtra and Gujarat lists in full, marquee places for 11 more states, and Maldives/Japan/Italy as international entries), 14 experience categories, 9 well-known festivals, and 3 packages. Seeded fields are identity only: name, state, type, broad theme tags, heritage type.
**Not seeded, deliberately:** history, architecture, stories, UNESCO status, coordinates, opening hours, ticket prices, distances, package prices, photos. Pages show "being researched" notices until you add verified content in Admin. Add sources in each record's `sources` field; set `verified: true` when reviewed. Folklore goes in `legends` (shown under a "not documented history" label). UNESCO: set `unesco: true` plus `unesco_source` (a whc.unesco.org link) only after checking UNESCO's official list.
Images: add `image` + `image_credit` (licensed or your own). Places without images show a neutral placeholder.

## Features
- **Search/filters:** 
  - *Packages page:* word-prefix search across title, destinations, linked places and their states, category, experience names, highlights and itinerary titles (case- and accent-insensitive, every word must match, best matches first). Filters: state/country, destination, category, experience, duration band, min/max price (price-on-request packages are excluded unless you tick the box, with a notice), hide sold out, plus **Travel month**, **Suited for** and **Minimum rating**, which appear automatically once at least one package has that data. Each option shows a live result count, active filters show as removable chips with Clear all, empty results suggest which filter to remove, sort covers recommended / duration / price (unpriced last) / A–Z, and the URL updates so a filtered view can be shared or bookmarked. Mobile collapses filters behind a Filters button. The homepage search form (destination, travellers, style) is honoured; the traveller count pre-fills the enquiry form.
  - *Destinations / Heritage / Cities:* same search engine, result count, chips, hints and shareable URLs; state, type, heritage type, UNESCO-verified, experience, budget and duration (matched against real packages).
  - `schema_v3.sql` is required for the 50-package catalogue. To enable the optional filters, add `"best_months": ["Oct","Nov"]` (names or 1–12) and `"suited_for": ["family","couple"]` to a package in Admin. Nothing is guessed; no data means no filter.
  - Popular (= featured), Trending (= real view counts), Recommended (from places you viewed), Recently viewed.
- **Map:** OpenStreetMap/Leaflet; markers only for places with coordinates. Admin → places → "Suggest coordinates (OpenStreetMap)" proposes a lookup that you must verify before saving. Directions/distances/travel times open live in Google Maps; none are stored or invented.
- **Trip planner:** multi-city list, order, nights, attractions/notes, dates, travellers, budget, preferences, map, printable summary, save to account, submit enquiry.
- **Tourist guide:** per-place fields (best time, how to reach, getting around, etiquette, visitor info, tips), a general pre-travel checklist, and a local guides directory (`guides` table, shown only when published; add only guides who have agreed and been verified).
- **Packages & enquiries:** price optional (`price_verified`; unverified prices are labelled "indicative", missing ones show "Price on request"). Enquiry → confirmed → completed, with payment tracked separately. No payment gateway, no fake confirmations.
- **Accounts:** Supabase Auth, email verification, reset, profile, saved places/packages/itineraries, enquiry status.
- **Admin (RLS-protected):** places, states, culture, experiences, packages, posts, guides, coupons, enquiries/contact messages, reviews, customers, bookings. Add/edit/delete, publish/unpublish. Editing uses a JSON editor.
- Dark mode, responsive nav, accessibility labels, SEO titles/descriptions, cookie notice, reduced-motion support.

## Known limits
- Clean URLs (`/heritage/khajuraho`) need host rewrite rules; add sitemap.xml for your domain.
- Image upload to Supabase Storage is not built; paste image URLs.
- Admin forms are JSON-based; no rich text editor.
- International destinations: architecture is ready (`country` field, `kind='country'`); add content as needed.
- Culture content for Malwa and Nimar is a structure with region filters, awaiting your verified entries.
- Not browser-tested against a live Supabase project; automated checks covered page rendering, filters and links only.

## Deploy
Any static host. Upload the folder as-is.

## The 50 packages
`supabase/seed_v3.sql` (and `js/seed-packages.js` for offline mode) hold the 50 packages from your brief, generated by `tools/gen_packages.js` (edit the data there and re-run). Each has title, slug, state, destinations, duration, category, themes, linked places and a short summary. Madhya Pradesh, Rajasthan and Uttar Pradesh packages also have a sightseeing outline per day. **Not set, on purpose:** prices (show "Price on request"), hotels, transport, inclusions/exclusions, images and availability claims. Durations for packages 30–50 were not in the brief, so they are labelled "Customisable" (a typical length is stored only for sorting). Add verified details in Admin → packages. International packages show a note that visa, airfare and inclusions are listed only once verified. Packages are published (`active`); unpublish any you want to hold back. Not built yet: special collections, per-package galleries/accommodation sections, and the customise-trip form.
