# HighFive Supply Store

A Next.js storefront for jewellery, personalized gifts and accessories in Ghana. The homepage follows the supplied HighFive design. Product photos and prices come from the supplied store screenshots. Some category banners and campaign imagery still use the design artwork.

## Run locally

Use Node.js 20.9 or newer. The included browser check uses Node.js 22 or newer and Chrome on Windows.

```sh
npm install
npm run dev
```

Open [the local storefront](http://localhost:3000). For production, run `npm run build` and `npm start`.

## Store setup

- Copy `.env.example` to `.env.local`. Set `NEXT_PUBLIC_WHATSAPP_NUMBER` to the confirmed store number in international format. This activates live WhatsApp ordering and contact links. When it is blank, checkout generates and copies the complete order message.
- Set `NEXT_PUBLIC_SITE_URL` to the production origin before building to populate the SEO links and sitemap. The remaining public settings control the store's phone, hours, location and social channels.
- Edit `src/data/catalog.ts` and add approved photographs in `public/images` to update the catalogue. Prices are integers in pesewas. Set product availability only after confirmation. Best-seller and new-arrival sections appear when the catalogue has products marked for them.
- Review the policy copy in `src/data/content.ts` against the store's final shipping, payment, pickup and return terms before publishing. Publish only confirmed product information. Add genuine reviews when available.
- The footer email form prepares a WhatsApp request to receive updates. The store handles that request in WhatsApp.
- WhatsApp actions dispatch a `highfive:whatsapp-click` browser event with a source and can report to an existing Google Analytics integration. The site does not initialize a tracker or include order details in click events.

Checkout combines cart items or prepares a single-item purchase. On the order-ready page, customers can review, copy or open the prepared message in WhatsApp. They can preview a JPG or PNG portrait for applicable products and attach it themselves in the chat. The preview and checkout details stay in memory, and preparing an order leaves the cart intact.

## Verify

```sh
npm run lint
npm run build
npm run test:e2e
```

Run the browser check with the site already serving. Set `TEST_URL` for a different port and `CHROME_PATH` for a different Chromium installation. Screenshots and the report are written to the ignored `test-results` folder.

The storefront is local until a hosting project is created. Administration, a database and online payments are later phases from the development plan.
