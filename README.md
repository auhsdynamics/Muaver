# MUAVER Store (React + Firebase)

Website: React (Vite) + Firebase (Firestore, Authentication, Storage, Hosting).
Built by AUHS Dynamics.

- Customers see the store at `/`. Checkout requires a phone number and delivery address, saves the order, then opens WhatsApp with the order details.
- Admin dashboard is at `/admin` (products, orders, banners, announcement bar, story, SEO, contact). Orders can be updated and printed.
- All content lives in Firestore. Until you press **Publish changes** the first time,
  the website shows the sample content from `src/data/seed.js`.

## 1. Firebase setup (one time)

1. Go to https://console.firebase.google.com and create a project (for example `muaver-store`).
2. Project settings > Your apps > add a **Web app**. Copy the config values.
3. Copy `.env.example` to `.env` and paste the values in.
4. Build > **Authentication** > Get started > enable **Email/Password**.
   Then Users > **Add user** (your admin email and a strong password). Copy that user's **UID**.
5. Build > **Firestore Database** > Create database (production mode).
   Create a collection named `admins`, with a document whose **ID is the UID** from step 4
   (add any field, for example `role: owner`). This is what makes that user an admin.
6. Build > **Storage** > Get started (for image uploads).
   Note: Firebase now asks for the Blaze (pay as you go) plan to create Storage.
   It has a free monthly allowance. If you do not want it, skip Storage and paste
   image links in the admin dashboard instead (uploads will not work).
7. Build > **Hosting** > Get started.

## 2. Run it on your computer

```
npm install
npm run dev
```
Open http://localhost:5173 and http://localhost:5173/admin

## 3. Put the rules and the website online

```
npm install -g firebase-tools
firebase login
firebase use --add        (choose your project)
npm run build
firebase deploy
```
This publishes the website, `firestore.rules` and `storage.rules`.
The rules let everyone read the store, and only admins write.

## 4. First login

1. Open `/admin`, sign in with the email and password from step 4.
2. Fix your real WhatsApp number, logo, banners, story and SEO text.
3. Press **Publish changes**. Your changes are saved to Firestore and go live for all customers.
4. Deploy the updated `firestore.rules` so customer order submissions can be created and admins can read/manage them.

## SEO notes

- `index.html` has the default title, description and share tags. Product pages set their own
  title, description and product data (JSON-LD) in the browser.
- This is a single page app. Google can read it, but WhatsApp and Facebook link previews only
  use the static tags in `index.html`. Add an `og:image` there (1200x630) after deploying.
- Add your real domain in `public/robots.txt` and submit the site in Google Search Console.
- For stronger SEO later, the project can be moved to Next.js with server rendering.

## Files

- `src/data/seed.js` sample content
- `src/components/Storefront.jsx` the customer website
- `src/components/AdminShell.jsx` the admin dashboard screens
- `src/pages/AdminPage.jsx` sign in, publishing to Firestore
- `src/lib/StoreContext.jsx`, `AuthContext.jsx` live data and login
- `firestore.rules`, `storage.rules`, `firebase.json` Firebase configuration

## Important

- Never share your admin password. The `/admin` page is protected by Firebase sign in and the
  rules, not by hiding the link.
- Firebase must be configured for store changes and customer orders to sync across devices. Without Firebase, admin changes and orders are saved in that browser only; the admin panel displays this limitation.
- Orders are not payments. Customers submit their phone and delivery address, the order is stored in Firestore, and WhatsApp opens with the order information for confirmation.
