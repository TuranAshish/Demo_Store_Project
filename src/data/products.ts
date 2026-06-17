export type Category = "All" | "Tech" | "Workspace" | "Lifestyle" | "Travel";

export type Product = {
  id: number;
  name: string;
  category: Exclude<Category, "All">;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  badge?: string;
  image: string;
  description: string;
  features: string[];
};

export const categories: Category[] = ["All", "Tech", "Workspace", "Lifestyle", "Travel"];

export const products: Product[] = [
  { id: 1, name: "AeroSound Pro", category: "Tech", price: 8999, originalPrice: 10999, rating: 4.9, reviews: 328, badge: "Best seller", image: "/products/headphones.svg", description: "Immersive wireless headphones with adaptive noise cancellation and a comfortable all-day fit.", features: ["40-hour battery", "Adaptive ANC", "Spatial audio"] },
  { id: 2, name: "Orbit Smartwatch", category: "Tech", price: 6499, rating: 4.8, reviews: 214, badge: "New", image: "/products/watch.svg", description: "A refined everyday smartwatch with wellness tracking, smart alerts and a crisp edge-to-edge display.", features: ["AMOLED display", "7-day battery", "Health tracking"] },
  { id: 3, name: "Arc Desk Lamp", category: "Workspace", price: 3299, originalPrice: 3999, rating: 4.7, reviews: 146, badge: "Save 18%", image: "/products/lamp.svg", description: "A sculptural dimmable desk lamp designed for focused work, reading and calm evening light.", features: ["Touch dimming", "Warm/cool modes", "USB-C power"] },
  { id: 4, name: "Form Ergo Chair", category: "Workspace", price: 18999, rating: 4.9, reviews: 91, badge: "Editor’s pick", image: "/products/chair.svg", description: "Supportive ergonomic seating with breathable mesh, adjustable lumbar support and a clean silhouette.", features: ["4D armrests", "Lumbar support", "Breathable mesh"] },
  { id: 5, name: "Terra Carry Pack", category: "Travel", price: 4799, rating: 4.8, reviews: 187, image: "/products/backpack.svg", description: "A weather-resistant carry pack with a protected laptop sleeve and smart travel organization.", features: ["24L capacity", "16-inch laptop sleeve", "Water resistant"] },
  { id: 6, name: "Drift Weekender", category: "Travel", price: 5999, originalPrice: 6999, rating: 4.6, reviews: 122, badge: "Limited", image: "/products/weekender.svg", description: "A spacious, structured weekender with premium hardware and a separate footwear compartment.", features: ["Cabin friendly", "Shoe compartment", "Recycled fabric"] },
  { id: 7, name: "Stoneware Set", category: "Lifestyle", price: 2499, rating: 4.7, reviews: 205, image: "/products/stoneware.svg", description: "A tactile set of handcrafted-inspired mugs and bowls in a warm, modern matte finish.", features: ["Set of 4", "Dishwasher safe", "Lead free"] },
  { id: 8, name: "Calm Essential Kit", category: "Lifestyle", price: 1999, originalPrice: 2499, rating: 4.8, reviews: 173, badge: "Gift ready", image: "/products/calm-kit.svg", description: "A curated home ritual with a soy candle, essential oil and ceramic aroma stone.", features: ["Natural ingredients", "Reusable packaging", "Three-piece set"] }
];
