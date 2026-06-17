# Turan Goods Store

A professional, responsive store website built with the current modern frontend stack:

- Vite 8 (Rolldown-powered)
- React 19.2
- TypeScript 6
- Tailwind CSS 4
- Lucide icons
- LocalStorage cart and wishlist persistence
- Responsive mobile navigation
- Search, category filters and sorting
- Product quick-view modal
- Cart drawer and demo checkout
- Local SVG product artwork, so the storefront does not depend on an image API

## Run on macOS

### 1. Install Node.js with Homebrew

```bash
brew install node@22
brew link --overwrite --force node@22
```

Confirm your version:

```bash
node -v
npm -v
```

Vite 8 requires Node.js 20.19+ or 22.12+. Node 22 is recommended for this project.

### 2. Open the project

After downloading and extracting the ZIP:

```bash
cd ~/Downloads/turan-goods-store
```

You can also type `cd ` with a trailing space, drag the folder into Terminal, and press Return.

### 3. Install dependencies

```bash
npm install
```

### 4. Start the website

```bash
npm run dev
```

The browser should open automatically. Otherwise visit:

```text
http://localhost:3000
```

Stop the server with `Control + C`.

## Build a production version

```bash
npm run build
npm run preview
```

The optimized files will be created in the `dist` folder.

## Where to edit

- Store design and functionality: `src/App.tsx`
- Colors and animations: `src/index.css`
- Products, prices and descriptions: `src/data/products.ts`
- Product artwork: `public/products`
- Store title and metadata: `index.html`

## Important

Checkout is a demonstration only. It does not charge cards or save customer details. Connect Stripe, Razorpay, Shopify, Medusa, Saleor, Supabase or another commerce backend before accepting real orders.
