export const categories = [
  { slug: 'necklaces', name: 'Necklaces', alt: 'Gold chain on cream satin' },
  { slug: 'bracelets', name: 'Bracelets', alt: 'Gold Cuban link bracelet' },
  { slug: 'rings', name: 'Rings', alt: 'Wide gold ring with crown detail' },
  { slug: 'earrings', name: 'Earrings', alt: 'Pair of gold hoop earrings' },
  { slug: 'personalized-gifts', name: 'Personalized Gifts', alt: 'Round gold portrait pendant' },
  { slug: 'jewellery-sets', name: 'Jewellery Sets', alt: 'Matching gold chain and bracelet' },
] as const;

export type Category = (typeof categories)[number]['slug'];
type ProductImage = { src: string; alt: string; detailSrc?: string };

export type Product = {
  sku: string;
  slug: string;
  name: string;
  categories: readonly Category[];
  price: number; // Pesewas
  description: string;
  images: readonly ProductImage[];
  label?: string;
  material?: string;
  personalized?: boolean;
  portrait?: boolean;
  availability: 'confirm' | 'in-stock' | 'unavailable';
  featured?: boolean;
  bestseller?: boolean;
  addedOn?: string;
};

export const products: readonly Product[] = [
  {
    sku: "HF-001",
    slug: "personalized-photo-pendant",
    name: "Personalized Photo Pendant",
    categories: ["personalized-gifts","necklaces"],
    price: 15000,
    description: "A personalized portrait pendant on a gold-tone chain.",
    images: [{ src: "/images/products/personalized-photo-pendant.webp", alt: "Two gold-coloured portrait pendant examples in red jewellery boxes" }, { src: "/images/products/photo-pendant-upper-detail.webp", alt: "Portrait detail from the pendant in the upper jewellery box" }, { src: "/images/products/photo-pendant-lower-detail.webp", alt: "Portrait detail from the pendant in the lower jewellery box" }],
    personalized: true,
    portrait: true,
    availability: 'confirm',
    featured: true,
    label: "Personalized",
  },
  {
    sku: "HF-002",
    slug: "king-bracelet-and-necklace-set",
    name: "King Bracelet and Necklace Set",
    categories: ["jewellery-sets","bracelets","necklaces"],
    price: 30000,
    description: "A matching King bracelet and bar pendant necklace.",
    images: [{ src: "/images/products/king-bracelet-and-necklace-set.webp", alt: "Gold-coloured King bracelet and matching engraved bar pendant necklace" }, { src: "/images/products/king-bracelet-detail.webp", alt: "Close-up of the King lettering on the bracelet" }, { src: "/images/products/king-necklace-detail.webp", alt: "Close-up of the engraved King necklace pendant" }],
    availability: 'confirm',
    featured: true,
    label: "Matching set",
  },
  {
    sku: "HF-003",
    slug: "personalized-name-necklace-and-bracelet-set",
    name: "Personalized Name Necklace and Bracelet Set",
    categories: ["jewellery-sets","necklaces","bracelets","personalized-gifts"],
    price: 30000,
    description: "A coordinated name pendant and engraved link bracelet.",
    images: [{ src: "/images/products/personalized-name-necklace-and-bracelet-set.webp", alt: "Gold-coloured name necklace and engraved bracelet in a white jewellery box" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-004",
    slug: "engraved-curb-chain-bracelet",
    name: "Engraved Curb Chain Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 15000,
    description: "A chunky curb-chain bracelet with a plate for your inscription.",
    images: [{ src: "/images/products/engraved-curb-chain-bracelet.webp", alt: "Gold-coloured curb-chain bracelet with a rectangular engraved nameplate" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-005",
    slug: "personalized-heart-locket",
    name: "Personalized Heart Locket",
    categories: ["necklaces","personalized-gifts"],
    price: 20000,
    description: "A heart-shaped locket necklace with space for a favourite portrait.",
    images: [{ src: "/images/products/personalized-heart-locket.webp", alt: "Open gold-coloured heart locket on a fine chain" }],
    personalized: true,
    portrait: true,
    availability: 'confirm',
  },
  {
    sku: "HF-006",
    slug: "silver-tone-bar-necklace-and-bracelet-set",
    name: "Silver-Tone Bar Necklace and Bracelet Set",
    categories: ["jewellery-sets","necklaces","bracelets","personalized-gifts"],
    price: 20000,
    description: "A silver-tone personalized bar necklace with a coordinating engraved bracelet.",
    images: [{ src: "/images/products/silver-tone-bar-necklace-and-bracelet-set.webp", alt: "Silver-tone bar necklace and engraved bracelet in an open white jewellery box" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-007",
    slug: "crown-name-necklace",
    name: "Crown Name Necklace",
    categories: ["necklaces","personalized-gifts"],
    price: 20000,
    description: "A bold name pendant topped with a crown detail.",
    images: [{ src: "/images/products/crown-name-necklace.webp", alt: "Gold-coloured block-letter name necklace with a crown above the first letter" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-008",
    slug: "personalized-beaded-bracelet",
    name: "Personalized Beaded Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 10000,
    description: "A colourful beaded bracelet with a custom nameplate.",
    images: [{ src: "/images/products/personalized-beaded-bracelet.webp", alt: "Blue and amber beaded bracelet with a rectangular nameplate" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-009",
    slug: "engraved-link-bracelet",
    name: "Engraved Link Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 12000,
    description: "A link bracelet with an engraved plate. The photo shows two finish examples.",
    images: [{ src: "/images/products/engraved-link-bracelet.webp", alt: "Gold-tone and silver-tone engraved link bracelets held side by side" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-010",
    slug: "boxed-personalized-name-necklace",
    name: "Boxed Personalized Name Necklace",
    categories: ["necklaces","personalized-gifts"],
    price: 15000,
    description: "A personalized name necklace shown in a light-coloured gift box.",
    images: [{ src: "/images/products/boxed-personalized-name-necklace.webp", alt: "Gold-coloured name pendant beside a silver ribbon bow" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-011",
    slug: "personalized-name-anklet",
    name: "Personalized Name Anklet",
    categories: ["personalized-gifts"],
    price: 20000,
    description: "A fine chain anklet with a script name and heart details.",
    images: [{ src: "/images/products/personalized-name-anklet.webp", alt: "Gold-coloured script name anklet worn around an ankle" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-012",
    slug: "engraved-puzzle-piece-necklace-set",
    name: "Engraved Puzzle Piece Necklace Set",
    categories: ["necklaces","jewellery-sets","personalized-gifts"],
    price: 20000,
    description: "Interlocking puzzle-piece pendants with engraving across the pieces.",
    images: [{ src: "/images/products/engraved-puzzle-piece-necklace-set.webp", alt: "Two gold-coloured puzzle piece pendants on matching chains" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-013",
    slug: "split-heart-necklace-set",
    name: "Split Heart Necklace Set",
    categories: ["necklaces","jewellery-sets","personalized-gifts"],
    price: 25000,
    description: "Two silver-tone pendants that form a heart when placed together.",
    images: [{ src: "/images/products/split-heart-necklace-set.webp", alt: "Two matching silver-tone heart halves on chains" }],
    availability: 'confirm',
  },
  {
    sku: "HF-014",
    slug: "black-engraved-chain-bracelet",
    name: "Black Engraved Chain Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 15000,
    description: "A black chain bracelet with space for a name or initials.",
    images: [{ src: "/images/products/black-engraved-chain-bracelet.webp", alt: "Black chain bracelet engraved with initials" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-015",
    slug: "braided-engraved-plate-bracelet",
    name: "Braided Engraved Plate Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 15000,
    description: "A black braided bracelet with a gold-tone plate for your initials.",
    images: [{ src: "/images/products/braided-engraved-plate-bracelet.webp", alt: "Black braided bracelet with a gold-coloured initial plate" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-016",
    slug: "engraved-bar-cord-necklace",
    name: "Engraved Bar Cord Necklace",
    categories: ["necklaces","personalized-gifts"],
    price: 10000,
    description: "An engraved bar pendant on a black cord. The photo shows several engraving examples.",
    images: [{ src: "/images/products/engraved-bar-cord-necklace.webp", alt: "Four engraved gold-coloured bar pendants on black cords" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-017",
    slug: "engraved-watch-link-bracelet",
    name: "Engraved Watch-Link Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 15000,
    description: "A custom engraved bracelet with watch-style links. The price is for one bracelet.",
    images: [{ src: "/images/products/engraved-watch-link-bracelet.webp", alt: "Two gold-coloured watch-link bracelets showing sample engravings" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-018",
    slug: "stacked-name-pendant",
    name: "Stacked Name Pendant",
    categories: ["necklaces","personalized-gifts"],
    price: 25000,
    description: "A bold pendant with names or words arranged on multiple lines.",
    images: [{ src: "/images/products/stacked-name-pendant.webp", alt: "Gold-coloured stacked-letter pendant on a textured black background" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-019",
    slug: "script-name-chain-necklace",
    name: "Script Name Chain Necklace",
    categories: ["necklaces","personalized-gifts"],
    price: 20000,
    description: "An engraved script name pendant on a gold-tone link chain.",
    images: [{ src: "/images/products/script-name-chain-necklace.webp", alt: "Gold-coloured script name pendant and chain displayed on a black glove" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-020",
    slug: "two-tone-engraved-bracelet",
    name: "Two-Tone Engraved Bracelet",
    categories: ["bracelets","personalized-gifts"],
    price: 15000,
    description: "A two-tone link bracelet with a wide engraving plate.",
    images: [{ src: "/images/products/two-tone-engraved-bracelet.webp", alt: "Two-tone bracelet with a gold-coloured nameplate on a dark display cushion" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-021",
    slug: "red-box-script-name-necklace",
    name: "Red Box Script Name Necklace",
    categories: ["necklaces","personalized-gifts"],
    price: 15000,
    description: "A script name pendant on a fine chain, shown in a red gift box.",
    images: [{ src: "/images/products/red-box-script-name-necklace.webp", alt: "Script name necklace next to a red ribbon bow and gift box" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-022",
    slug: "crown-and-heart-script-necklace",
    name: "Crown and Heart Script Necklace",
    categories: ["necklaces","personalized-gifts"],
    price: 20000,
    description: "A personalized script pendant with crown and heart details.",
    images: [{ src: "/images/products/crown-and-heart-script-necklace.webp", alt: "Gold-coloured script name pendant with a small crown and heart" }],
    personalized: true,
    availability: 'confirm',
  },
  {
    sku: "HF-023",
    slug: "red-box-engraved-jewellery-set",
    name: "Red Box Engraved Jewellery Set",
    categories: ["jewellery-sets","bracelets","necklaces","personalized-gifts"],
    price: 30000,
    description: "A coordinating engraved bracelet and bar pendant necklace, shown in a red gift box.",
    images: [{ src: "/images/products/red-box-engraved-jewellery-set.webp", alt: "Gold-coloured engraved bracelet and bar pendant in an open red case" }],
    personalized: true,
    availability: 'confirm',
  },
];

export const availabilityLabels: Record<Product['availability'], string> = {
  confirm: 'Confirm with store',
  'in-stock': 'In stock',
  unavailable: 'Unavailable',
};

export const getProduct = (slug: string) => products.find(product => product.slug === slug);
export const getCategory = (slug: string) => categories.find(category => category.slug === slug);

export function money(pesewas: number) {
  return 'GH₵' + new Intl.NumberFormat('en-GH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(pesewas / 100);
}

