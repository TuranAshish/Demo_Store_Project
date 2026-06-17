import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Heart,
  Leaf,
  Menu,
  Minus,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  type FormEvent,
  type ReactNode,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from "react";
import { categories, type Category, type Product, products } from "./data/products";

type Cart = Record<number, number>;
type SortOption = "featured" | "price-low" | "price-high" | "rating";

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const serviceItems: Array<{ icon: LucideIcon; title: string; detail: string }> = [
  { icon: Truck, title: "Free shipping", detail: "On orders above ₹2,999" },
  { icon: ShieldCheck, title: "Secure checkout", detail: "Protected demo flow" },
  { icon: PackageCheck, title: "Easy returns", detail: "14-day return window" },
  { icon: Leaf, title: "Considered goods", detail: "Design with less waste" },
];

function IconButton({
  label,
  children,
  onClick,
  active = false,
}: {
  label: string;
  children: ReactNode;
  onClick?: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`grid size-11 place-items-center rounded-full border transition hover:-translate-y-0.5 ${
        active
          ? "border-[#183a2c] bg-[#183a2c] text-white"
          : "border-black/10 bg-white/85 text-[#18201d] hover:border-black/25"
      }`}
    >
      {children}
    </button>
  );
}

export default function App() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [category, setCategory] = useState<Category>("All");
  const [sort, setSort] = useState<SortOption>("featured");
  const [cart, setCart] = useState<Cart>({});
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("turan-goods-cart");
      const savedWishlist = localStorage.getItem("turan-goods-wishlist");
      if (savedCart) setCart(JSON.parse(savedCart) as Cart);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist) as number[]);
    } catch {
      // Invalid browser storage is safely ignored.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem("turan-goods-cart", JSON.stringify(cart));
  }, [cart, ready]);

  useEffect(() => {
    if (ready) localStorage.setItem("turan-goods-wishlist", JSON.stringify(wishlist));
  }, [wishlist, ready]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    const modalOpen = cartOpen || Boolean(quickView) || checkoutOpen || mobileOpen;
    document.body.style.overflow = modalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [cartOpen, quickView, checkoutOpen, mobileOpen]);

  const visibleProducts = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesCategory = category === "All" || product.category === category;
      const matchesWishlist = !wishlistOnly || wishlist.includes(product.id);
      const matchesQuery =
        !normalizedQuery ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.category.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesWishlist && matchesQuery;
    });

    return [...result].sort((a, b) => {
      if (sort === "price-low") return a.price - b.price;
      if (sort === "price-high") return b.price - a.price;
      if (sort === "rating") return b.rating - a.rating;
      return Number(Boolean(b.badge)) - Number(Boolean(a.badge));
    });
  }, [category, deferredQuery, sort, wishlist, wishlistOnly]);

  const cartItems = useMemo(
    () =>
      products
        .filter((product) => cart[product.id])
        .map((product) => ({ ...product, quantity: cart[product.id] })),
    [cart],
  );

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartItems.reduce((total, item) => total + item.price * item.quantity, 0);

  const addToCart = (product: Product, quantity = 1) => {
    setCart((current) => ({ ...current, [product.id]: (current[product.id] ?? 0) + quantity }));
    setToast(`${product.name} added to cart`);
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setCart((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId];
      else next[productId] = quantity;
      return next;
    });
  };

  const toggleWishlist = (product: Product) => {
    const alreadySaved = wishlist.includes(product.id);
    setWishlist((current) =>
      alreadySaved ? current.filter((id) => id !== product.id) : [...current, product.id],
    );
    setToast(alreadySaved ? "Removed from wishlist" : "Saved to wishlist");
  };

  const scrollToShop = () => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });

  return (
    <main className="min-h-screen overflow-x-hidden">
      <div className="bg-[#183a2c] px-4 py-2.5 text-center text-xs font-bold tracking-[0.12em] text-white sm:text-sm">
        FREE SHIPPING ABOVE ₹2,999 · 14-DAY EASY RETURNS
      </div>

      <header className="sticky top-0 z-40 border-b border-black/8 bg-[#f7f7f2]/88 backdrop-blur-xl">
        <div className="container-shell flex h-20 items-center justify-between gap-4">
          <button type="button" onClick={scrollToShop} className="flex items-center gap-3 text-left">
            <span className="grid size-10 place-items-center rounded-[14px] bg-[#183a2c] text-sm font-black text-[#dff45d]">
              TG
            </span>
            <span>
              <span className="block text-[15px] font-extrabold tracking-[0.18em]">TURAN GOODS</span>
              <span className="hidden text-[10px] font-semibold tracking-[0.2em] text-black/45 sm:block">
                MODERN ESSENTIALS
              </span>
            </span>
          </button>

          <nav className="hidden items-center gap-8 text-sm font-bold lg:flex" aria-label="Main navigation">
            <button type="button" onClick={scrollToShop} className="transition hover:text-[#526700]">
              Shop
            </button>
            <a href="#story" className="transition hover:text-[#526700]">
              Our story
            </a>
            <a href="#journal" className="transition hover:text-[#526700]">
              Journal
            </a>
          </nav>

          <div className="hidden max-w-[340px] flex-1 items-center rounded-full border border-black/10 bg-white px-4 md:flex">
            <Search size={17} className="text-black/45" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search products"
              className="h-11 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-black/35"
              aria-label="Search products"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="text-black/45 hover:text-black"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <IconButton
                label={`${wishlist.length} wishlist items`}
                active={wishlistOnly}
                onClick={() => {
                  setWishlistOnly((current) => !current);
                  setCategory("All");
                  window.setTimeout(scrollToShop, 0);
                }}
              >
                <Heart size={19} fill={wishlist.length ? "currentColor" : "none"} />
              </IconButton>
            </div>
            <div className="relative">
              <IconButton label={`Open cart with ${cartCount} items`} onClick={() => setCartOpen(true)}>
                <ShoppingBag size={19} />
              </IconButton>
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-[#dff45d] text-[10px] font-black text-[#18201d]">
                  {cartCount}
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="grid size-11 place-items-center rounded-full border border-black/10 bg-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <section className="hero-glow soft-grid relative border-b border-black/8">
        <div className="container-shell grid min-h-[690px] items-center gap-12 py-16 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/75 px-4 py-2 text-xs font-extrabold tracking-[0.16em] backdrop-blur">
              <Sparkles size={15} /> NEW SEASON · 2026
            </div>
            <h1 className="font-display text-[clamp(3.4rem,8vw,7.2rem)] leading-[0.86] tracking-[-0.055em]">
              Better things,
              <span className="block italic text-[#526700]">beautifully chosen.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-black/58 sm:text-lg">
              Useful objects for modern life—selected for thoughtful design, lasting quality and everyday ease.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={scrollToShop}
                className="inline-flex h-14 items-center justify-center gap-3 rounded-full bg-[#183a2c] px-7 text-sm font-extrabold text-white transition hover:-translate-y-1 hover:bg-[#102b20]"
              >
                Shop the collection <ArrowRight size={18} />
              </button>
              <a
                href="#story"
                className="inline-flex h-14 items-center justify-center rounded-full border border-black/15 bg-white/55 px-7 text-sm font-extrabold transition hover:bg-white"
              >
                Why Turan Goods
              </a>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-5 border-t border-black/10 pt-7">
              <div>
                <strong className="block text-xl">4.8/5</strong>
                <span className="text-xs text-black/50">Average rating</span>
              </div>
              <div>
                <strong className="block text-xl">12K+</strong>
                <span className="text-xs text-black/50">Happy customers</span>
              </div>
              <div>
                <strong className="block text-xl">48 hr</strong>
                <span className="text-xs text-black/50">Fast dispatch</span>
              </div>
            </div>
          </div>

          <div className="relative mx-auto h-[510px] w-full max-w-[540px] sm:h-[590px]">
            <div className="absolute inset-0 rotate-3 rounded-[42px] bg-[#dff45d]" />
            <div className="glass absolute inset-3 overflow-hidden rounded-[38px] p-5 shadow-2xl sm:p-8">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-[#183a2c] px-3 py-1.5 text-[10px] font-black tracking-[0.16em] text-white">
                  CURATED EDIT
                </span>
                <span className="text-xs font-bold text-black/45">01 — 03</span>
              </div>
              <div className="relative mt-4 h-[355px] overflow-hidden rounded-[28px] bg-[#e9ede2] sm:h-[415px]">
                <img
                  src="/products/headphones.svg"
                  alt="AeroSound Pro headphones"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-black/40">Featured product</p>
                  <h2 className="mt-1 text-xl font-extrabold">AeroSound Pro</h2>
                </div>
                <button
                  type="button"
                  onClick={() => addToCart(products[0])}
                  className="grid size-13 shrink-0 place-items-center rounded-full bg-[#183a2c] text-white transition hover:scale-105"
                  aria-label="Add AeroSound Pro to cart"
                >
                  <Plus size={22} />
                </button>
              </div>
            </div>
            <div className="glass absolute -left-3 top-[52%] hidden rounded-2xl px-4 py-3 shadow-xl sm:flex">
              <BadgeCheck className="mr-2 text-[#526700]" size={20} />
              <div>
                <strong className="block text-xs">Quality checked</strong>
                <span className="text-[10px] text-black/45">Every item, every batch</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-black/8 bg-white">
        <div className="container-shell grid gap-5 py-7 sm:grid-cols-2 lg:grid-cols-4">
          {serviceItems.map(({ icon: FeatureIcon, title, detail }) => (
            <div key={title} className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-[#eff3dc]">
                <FeatureIcon size={18} />
              </span>
              <div>
                <strong className="block text-sm">{title}</strong>
                <span className="text-xs text-black/45">{detail}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="shop" className="container-shell py-20 sm:py-28">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526700]">The collection</p>
            <h2 className="font-display mt-3 max-w-2xl text-5xl leading-none tracking-[-0.035em] sm:text-6xl">
              Designed to earn its place.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-black/52">
            A focused collection of reliable, useful pieces selected for work, travel and the rituals in between.
          </p>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-y border-black/10 py-5 md:flex-row md:items-center md:justify-between">
          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 md:pb-0">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-bold transition ${
                  category === item
                    ? "bg-[#183a2c] text-white"
                    : "border border-black/10 bg-white hover:border-black/25"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <span className="text-sm text-black/45">{visibleProducts.length} products</span>
            <label className="relative">
              <span className="sr-only">Sort products</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="h-11 appearance-none rounded-full border border-black/10 bg-white pl-4 pr-10 text-sm font-bold outline-none focus:border-black/35"
              >
                <option value="featured">Featured</option>
                <option value="price-low">Price: Low to high</option>
                <option value="price-high">Price: High to low</option>
                <option value="rating">Top rated</option>
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
            </label>
          </div>
        </div>

        {visibleProducts.length ? (
          <div className="mt-8 grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                wished={wishlist.includes(product.id)}
                onWish={() => toggleWishlist(product)}
                onAdd={() => addToCart(product)}
                onQuick={() => setQuickView(product)}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-[32px] border border-dashed border-black/15 bg-white px-6 py-20 text-center">
            <Search className="mx-auto text-black/25" size={34} />
            <h3 className="mt-4 text-xl font-extrabold">No products found</h3>
            <p className="mt-2 text-sm text-black/45">Try another search or category.</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
                setWishlistOnly(false);
              }}
              className="mt-5 rounded-full bg-[#183a2c] px-5 py-2.5 text-sm font-bold text-white"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>

      <section id="story" className="bg-[#183a2c] text-white">
        <div className="container-shell grid gap-10 py-20 lg:grid-cols-[.9fr_1.1fr] lg:items-center lg:py-28">
          <div className="relative min-h-[430px] overflow-hidden rounded-[36px] bg-[#dff45d] p-8 text-[#18201d] sm:p-12">
            <span className="text-xs font-black uppercase tracking-[0.2em]">Why we exist</span>
            <div className="absolute -bottom-14 -right-14 size-72 rounded-full border-[52px] border-[#183a2c]/10" />
            <div className="absolute bottom-10 left-10 right-10 rounded-[28px] bg-white p-6 shadow-2xl sm:left-12 sm:right-auto sm:w-72">
              <Leaf size={30} />
              <p className="mt-5 text-2xl font-extrabold leading-tight">Buy fewer things. Choose better ones.</p>
            </div>
          </div>
          <div className="lg:pl-10">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#dff45d]">Our point of view</p>
            <h2 className="font-display mt-4 text-5xl leading-[1.02] tracking-[-0.04em] sm:text-6xl">
              Good design should make ordinary days feel easier.
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-white/65">
              We look for products that balance function, durability and visual calm. Every item must solve a real need and
              feel good to live with.
            </p>
            <div className="mt-9 grid gap-5 sm:grid-cols-2">
              {["Useful before trendy", "Quality before quantity", "Honest product details", "Lower-waste packaging"].map(
                (item) => (
                  <div key={item} className="flex items-center gap-3 border-t border-white/15 pt-4 text-sm font-bold">
                    <Check size={18} className="text-[#dff45d]" />
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="journal" className="container-shell py-20 sm:py-28">
        <div className="rounded-[38px] border border-black/8 bg-white p-7 shadow-[0_25px_80px_rgba(29,50,40,.08)] sm:p-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="max-w-xl">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#526700]">The Sunday edit</p>
            <h2 className="font-display mt-3 text-4xl leading-tight tracking-[-0.03em] sm:text-5xl">
              Ideas for a calmer, better-designed life.
            </h2>
            <p className="mt-4 text-sm leading-7 text-black/50">
              Monthly product stories, workspace advice and first access to new collections.
            </p>
          </div>
          <NewsletterForm />
        </div>
      </section>

      <footer className="border-t border-black/10 bg-[#eef0e8]">
        <div className="container-shell grid gap-12 py-14 lg:grid-cols-[1.3fr_.7fr_.7fr_.7fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-[14px] bg-[#183a2c] text-sm font-black text-[#dff45d]">
                TG
              </span>
              <strong className="tracking-[0.18em]">TURAN GOODS</strong>
            </div>
            <p className="mt-5 max-w-sm text-sm leading-7 text-black/48">
              A demonstration store built with a modern, fast frontend stack. Replace the sample products and connect your
              preferred commerce backend.
            </p>
          </div>
          {[
            { title: "Shop", links: ["New arrivals", "Best sellers", "Gift ideas"] },
            { title: "Help", links: ["Shipping", "Returns", "Contact"] },
            { title: "Follow", links: ["Instagram", "LinkedIn", "Pinterest"] },
          ].map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-black uppercase tracking-[0.2em]">{group.title}</h3>
              <div className="mt-5 flex flex-col gap-3 text-sm text-black/52">
                {group.links.map((link) => (
                  <a key={link} href="#shop" className="hover:text-black">
                    {link}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="container-shell flex flex-col gap-3 border-t border-black/10 py-5 text-xs text-black/45 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Turan Goods. Demo storefront.</span>
          <span>Privacy · Terms · Accessibility</span>
        </div>
      </footer>

      {mobileOpen && (
        <div
          className="modal-backdrop fixed inset-0 z-50 bg-black/35 backdrop-blur-sm"
          onMouseDown={() => setMobileOpen(false)}
        >
          <div
            className="drawer-panel ml-auto h-full w-[min(88vw,380px)] bg-[#f7f7f2] p-6"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <strong className="tracking-[0.18em]">MENU</strong>
              <IconButton label="Close menu" onClick={() => setMobileOpen(false)}>
                <X size={19} />
              </IconButton>
            </div>
            <div className="mt-8 flex items-center rounded-full border border-black/10 bg-white px-4">
              <Search size={17} className="text-black/45" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search products"
                className="h-12 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
              />
            </div>
            <nav className="mt-8 flex flex-col border-t border-black/10 text-3xl font-extrabold">
              {[
                { label: "Shop", href: "#shop" },
                { label: "Our story", href: "#story" },
                { label: "Journal", href: "#journal" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="border-b border-black/10 py-5"
                >
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        </div>
      )}

      {cartOpen && (
        <CartDrawer
          items={cartItems}
          subtotal={subtotal}
          onClose={() => setCartOpen(false)}
          onUpdate={updateQuantity}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
        />
      )}

      {quickView && (
        <QuickView
          product={quickView}
          wished={wishlist.includes(quickView.id)}
          onClose={() => setQuickView(null)}
          onWish={() => toggleWishlist(quickView)}
          onAdd={(quantity) => {
            addToCart(quickView, quantity);
            setQuickView(null);
          }}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          total={subtotal}
          onClose={() => setCheckoutOpen(false)}
          onSuccess={() => {
            setCart({});
            setCheckoutOpen(false);
            setToast("Demo order placed successfully");
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          className="toast-in fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#18201d] px-5 py-3 text-sm font-bold text-white shadow-2xl"
        >
          <Check size={17} className="text-[#dff45d]" /> {toast}
        </div>
      )}
    </main>
  );
}

function ProductCard({
  product,
  wished,
  onWish,
  onAdd,
  onQuick,
}: {
  product: Product;
  wished: boolean;
  onWish: () => void;
  onAdd: () => void;
  onQuick: () => void;
}) {
  return (
    <article className="group">
      <div className="card-lift relative aspect-[4/4.65] overflow-hidden rounded-[28px] border border-black/8 bg-white">
        <button type="button" onClick={onQuick} aria-label={`View ${product.name}`} className="absolute inset-0 z-10" />
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="product-image h-full w-full object-cover"
        />
        {product.badge && (
          <span className="absolute left-4 top-4 z-20 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] shadow-sm backdrop-blur">
            {product.badge}
          </span>
        )}
        <button
          type="button"
          onClick={onWish}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full border border-white/70 shadow-sm backdrop-blur transition ${
            wished ? "bg-[#183a2c] text-white" : "bg-white/80 hover:bg-white"
          }`}
        >
          <Heart size={17} fill={wished ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={onAdd}
          className="absolute bottom-4 left-4 right-4 z-20 flex h-12 translate-y-3 items-center justify-center gap-2 rounded-full bg-[#183a2c] text-sm font-extrabold text-white opacity-0 shadow-xl transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100"
        >
          Add to cart <Plus size={17} />
        </button>
      </div>
      <div className="px-1 pt-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-black uppercase tracking-[0.16em] text-black/38">{product.category}</span>
          <span className="flex items-center gap-1 text-xs font-bold">
            <Star size={13} fill="currentColor" /> {product.rating}
          </span>
        </div>
        <button type="button" onClick={onQuick} className="mt-1 text-left text-lg font-extrabold hover:underline">
          {product.name}
        </button>
        <div className="mt-1 flex items-center gap-2">
          <span className="font-bold">{currency.format(product.price)}</span>
          {product.originalPrice && (
            <span className="text-sm text-black/35 line-through">{currency.format(product.originalPrice)}</span>
          )}
        </div>
      </div>
    </article>
  );
}

function CartDrawer({
  items,
  subtotal,
  onClose,
  onUpdate,
  onCheckout,
}: {
  items: Array<Product & { quantity: number }>;
  subtotal: number;
  onClose: () => void;
  onUpdate: (id: number, quantity: number) => void;
  onCheckout: () => void;
}) {
  return (
    <div className="modal-backdrop fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" onMouseDown={onClose}>
      <aside
        className="drawer-panel ml-auto flex h-full w-full max-w-[470px] flex-col bg-[#f7f7f2]"
        onMouseDown={(event) => event.stopPropagation()}
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-black/40">Your selection</p>
            <h2 className="mt-1 text-2xl font-extrabold">Shopping bag</h2>
          </div>
          <IconButton label="Close cart" onClick={onClose}>
            <X size={19} />
          </IconButton>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          {items.length ? (
            <div className="space-y-5">
              {items.map((item) => (
                <div key={item.id} className="flex gap-4 rounded-[22px] border border-black/8 bg-white p-3">
                  <div className="size-24 shrink-0 overflow-hidden rounded-2xl bg-[#edf0e7]">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="min-w-0 flex-1 py-1">
                    <div className="flex justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-black/35">
                          {item.category}
                        </p>
                        <h3 className="truncate font-extrabold">{item.name}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onUpdate(item.id, 0)}
                        aria-label={`Remove ${item.name}`}
                        className="self-start text-black/35 hover:text-black"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-black/10">
                        <button
                          type="button"
                          onClick={() => onUpdate(item.id, item.quantity - 1)}
                          className="grid size-8 place-items-center"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-7 text-center text-xs font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => onUpdate(item.id, item.quantity + 1)}
                          className="grid size-8 place-items-center"
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <strong className="text-sm">{currency.format(item.price * item.quantity)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid h-full place-items-center text-center">
              <div>
                <ShoppingBag className="mx-auto text-black/20" size={48} />
                <h3 className="mt-4 text-xl font-extrabold">Your bag is empty</h3>
                <p className="mt-2 text-sm text-black/45">Add something useful and beautiful.</p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 rounded-full bg-[#183a2c] px-5 py-2.5 text-sm font-bold text-white"
                >
                  Continue shopping
                </button>
              </div>
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-black/10 bg-white p-6">
            <div className="flex items-center justify-between">
              <span className="text-sm text-black/55">Subtotal</span>
              <strong className="text-xl">{currency.format(subtotal)}</strong>
            </div>
            <p className="mt-2 text-xs text-black/40">Shipping and taxes are shown at checkout.</p>
            <button
              type="button"
              onClick={onCheckout}
              className="mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#183a2c] text-sm font-extrabold text-white transition hover:bg-[#102b20]"
            >
              Proceed to checkout <ArrowRight size={18} />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

function QuickView({
  product,
  wished,
  onClose,
  onWish,
  onAdd,
}: {
  product: Product;
  wished: boolean;
  onClose: () => void;
  onWish: () => void;
  onAdd: (quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  return (
    <div
      className="modal-backdrop fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/45 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="modal-panel relative my-6 grid w-full max-w-4xl overflow-hidden rounded-[32px] bg-white shadow-2xl lg:grid-cols-2"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full bg-white/85 shadow"
        >
          <X size={18} />
        </button>
        <div className="min-h-[390px] bg-[#edf0e7] lg:min-h-[590px]">
          <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <p className="text-xs font-black uppercase tracking-[0.2em] text-[#526700]">{product.category}</p>
          <h2 className="font-display mt-3 text-4xl leading-none tracking-[-0.04em] sm:text-5xl">{product.name}</h2>
          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Star size={16} fill="currentColor" /> <strong>{product.rating}</strong>
            </div>
            <span className="text-sm text-black/40">{product.reviews} reviews</span>
          </div>
          <div className="mt-5 flex items-center gap-3">
            <strong className="text-2xl">{currency.format(product.price)}</strong>
            {product.originalPrice && (
              <span className="text-black/35 line-through">{currency.format(product.originalPrice)}</span>
            )}
          </div>
          <p className="mt-5 text-sm leading-7 text-black/55">{product.description}</p>
          <div className="mt-6 space-y-3">
            {product.features.map((feature) => (
              <div key={feature} className="flex items-center gap-3 text-sm font-bold">
                <span className="grid size-6 place-items-center rounded-full bg-[#eff3dc]">
                  <Check size={14} />
                </span>
                {feature}
              </div>
            ))}
          </div>
          <div className="mt-8 flex gap-3">
            <div className="flex h-13 items-center rounded-full border border-black/12">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="grid h-full w-11 place-items-center"
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(quantity + 1)}
                className="grid h-full w-11 place-items-center"
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={() => onAdd(quantity)}
              className="flex h-13 flex-1 items-center justify-center gap-2 rounded-full bg-[#183a2c] px-5 text-sm font-extrabold text-white"
            >
              Add to cart <ShoppingBag size={17} />
            </button>
            <IconButton label="Toggle wishlist" onClick={onWish} active={wished}>
              <Heart size={18} fill={wished ? "currentColor" : "none"} />
            </IconButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function CheckoutModal({ total, onClose, onSuccess }: { total: number; onClose: () => void; onSuccess: () => void }) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    if (!email.includes("@") || total <= 0) {
      setError("Please provide valid checkout details.");
      return;
    }
    setError("");
    startTransition(async () => {
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      onSuccess();
    });
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/45 p-4 backdrop-blur-sm"
      onMouseDown={onClose}
    >
      <div
        className="modal-panel my-6 w-full max-w-xl rounded-[32px] bg-white p-7 shadow-2xl sm:p-10"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#526700]">Secure demo checkout</p>
            <h2 className="mt-2 text-3xl font-extrabold">Complete your order</h2>
          </div>
          <IconButton label="Close checkout" onClick={onClose}>
            <X size={18} />
          </IconButton>
        </div>
        <div className="mt-6 rounded-2xl bg-[#eff3dc] p-4 text-sm">
          <strong>Demo mode:</strong> no card is charged and no personal data is stored.
        </div>
        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <div>
            <label htmlFor="email" className="mb-2 block text-xs font-black uppercase tracking-[0.13em]">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@example.com"
              className="h-13 w-full rounded-2xl border border-black/12 px-4 outline-none focus:border-[#183a2c]"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-2 block text-xs font-black uppercase tracking-[0.13em]">
                Full name
              </label>
              <input
                id="name"
                name="name"
                required
                placeholder="Ashish Turan"
                className="h-13 w-full rounded-2xl border border-black/12 px-4 outline-none focus:border-[#183a2c]"
              />
            </div>
            <div>
              <label htmlFor="postal" className="mb-2 block text-xs font-black uppercase tracking-[0.13em]">
                PIN code
              </label>
              <input
                id="postal"
                name="postal"
                required
                inputMode="numeric"
                placeholder="136118"
                className="h-13 w-full rounded-2xl border border-black/12 px-4 outline-none focus:border-[#183a2c]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="address" className="mb-2 block text-xs font-black uppercase tracking-[0.13em]">
              Delivery address
            </label>
            <textarea
              id="address"
              name="address"
              required
              rows={3}
              placeholder="House number, street, city, state"
              className="w-full resize-none rounded-2xl border border-black/12 p-4 outline-none focus:border-[#183a2c]"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm font-bold text-red-700">
              {error}
            </p>
          )}
          <div className="flex items-center justify-between border-t border-black/10 pt-5">
            <span className="text-sm text-black/50">Order total</span>
            <strong className="text-2xl">{currency.format(total)}</strong>
          </div>
          <button
            disabled={isPending}
            type="submit"
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#183a2c] text-sm font-extrabold text-white disabled:cursor-wait disabled:opacity-60"
          >
            {isPending ? "Creating demo order…" : "Place demo order"}
            {!isPending && <ArrowRight size={18} />}
          </button>
        </form>
      </div>
    </div>
  );
}

function NewsletterForm() {
  const [sent, setSent] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(true);
  };

  return sent ? (
    <div className="mt-7 flex min-w-[300px] items-center gap-3 rounded-2xl bg-[#eff3dc] px-5 py-4 text-sm font-bold lg:mt-0">
      <Check size={18} /> You’re on the list.
    </div>
  ) : (
    <form onSubmit={submit} className="mt-7 flex min-w-0 max-w-xl flex-col gap-3 sm:flex-row lg:mt-0 lg:min-w-[420px]">
      <input
        type="email"
        required
        aria-label="Email address"
        placeholder="Email address"
        className="h-14 min-w-0 flex-1 rounded-full border border-black/12 bg-[#f7f7f2] px-5 outline-none focus:border-[#183a2c]"
      />
      <button type="submit" className="h-14 rounded-full bg-[#183a2c] px-6 text-sm font-extrabold text-white">
        Subscribe
      </button>
    </form>
  );
}
