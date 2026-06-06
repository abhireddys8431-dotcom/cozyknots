export const seedProducts = [
  {
    id: "1",
    name: "Sunflower Market Tote",
    category: "bags",
    price: 32.00,
    description: "Handcrafted from 100% premium mercerized cotton yarn, the Sunflower Market Tote is both durable and stylish. Featuring vibrant yellow petals and a sturdy double-thick strap, it is perfect for farmer's markets, beach trips, or daily errands. The open-mesh stitch pattern expands to fit all your items comfortably. To care for this piece, hand wash in cool water with mild detergent, lay flat to dry, and avoid wringing to maintain its shape.",
    colors: ["Warm Yellow", "Sage Green", "Terra Cotta"],
    stock: 24,
    rating: 4.8,
    reviewsCount: 42,
    images: [
      "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "Bestseller",
    frequentlyBoughtWith: ["3"] // Cozy Cable Headband
  },
  {
    id: "2",
    name: "Cloud 9 Baby Blanket",
    category: "blankets",
    price: 68.00,
    description: "Woven with ultra-soft organic bamboo-acrylic blend yarn, the Cloud 9 Baby Blanket offers cloud-like comfort for your little one. The delicate waffle stitch creates a plush, thermal texture that is gentle on sensitive skin while remaining breathable. Perfect as a nursery accent or stroller blanket. Machine wash on a gentle cycle in a mesh laundry bag, tumble dry on low heat, and do not bleach to preserve its softness.",
    colors: ["Pastel Pink", "Baby Blue", "Soft Mint", "Ivory"],
    stock: 15,
    rating: 4.9,
    reviewsCount: 28,
    images: [
      "https://images.unsplash.com/photo-1580372648132-7c4586ecaf8c?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "New",
    frequentlyBoughtWith: ["5"] // Cuddly Bear Amigurumi
  },
  {
    id: "3",
    name: "Cozy Cable Headband",
    category: "accessories",
    price: 18.00,
    description: "Keep warm in style with our Cozy Cable Headband, hand-knit using a luxurious merino wool and alpaca blend yarn. The intricate braided cable knit pattern offers a classic, sophisticated look while providing excellent warmth and wind protection for your ears. Features an elasticized back for a comfortable fit. Hand wash only in lukewarm water with wool-safe wash, reshape while damp, and dry flat on a clean towel.",
    colors: ["Oatmeal", "Mustard", "Dusty Rose", "Forest Green"],
    stock: 35,
    rating: 4.6,
    reviewsCount: 56,
    images: [
      "https://images.unsplash.com/photo-1576243345690-4e4b79b63288?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "",
    frequentlyBoughtWith: ["1"] // Sunflower Market Tote
  },
  {
    id: "4",
    name: "Boho Tassel Crossbody",
    category: "bags",
    price: 45.00,
    description: "Express your free spirit with the Boho Tassel Crossbody bag, hand-crocheted from durable recycled cotton cord. It features a beautiful chevron stripe design, a secure magnetic snap closure, a fully lined fabric interior, and playful fringe tassels. The long, reinforced strap fits comfortably across the shoulder. Spot clean with a damp cloth and mild soap; do not submerge in water to protect the interior lining and fringe tassels.",
    colors: ["Beige & Cream", "Sage & Ivory", "Charcoal & Blush"],
    stock: 4, // Shows "Only X left!" because stock <= 5
    rating: 4.7,
    reviewsCount: 19,
    images: [
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1566150905458-1bf1fc15aae9?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "Limited",
    frequentlyBoughtWith: ["11"] // Luna Crescent Shawl
  },
  {
    id: "5",
    name: "Cuddly Bear Amigurumi",
    category: "toys",
    price: 26.00,
    description: "Meet Barnaby, our Cuddly Bear Amigurumi, hand-crocheted with soft chenille yarn for an incredibly huggable velvet texture. Barnaby features child-safe safety eyes, embroidered details, and hypoallergenic poly-fill stuffing, making him a safe, loyal companion for toddlers and kids alike. Hand wash with a damp cloth or hand wash gently in cold water with mild baby soap, then air dry completely out of direct sunlight.",
    colors: ["Honey Brown", "Cream", "Soft Grey"],
    stock: 20,
    rating: 5.0,
    reviewsCount: 34,
    images: [
      "https://images.unsplash.com/photo-1559251606-c623743a6d76?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "Bestseller",
    frequentlyBoughtWith: ["2"] // Cloud 9 Baby Blanket
  },
  {
    id: "6",
    name: "Sweet Clover Coaster Set",
    category: "home decor",
    price: 22.00,
    description: "Protect your surfaces with our Sweet Clover Coaster Set, containing four leaf-shaped coasters crocheted from 100% thick mercerized cotton yarn. These coasters are highly absorbent, heat-resistant, and add a rustic, cottagecore touch to your dining or coffee table. The set comes bound in a rustic twine bow. Machine washable in cold water on gentle cycle; lay flat to dry and iron on medium heat if needed.",
    colors: ["Sage Green", "Forest Green", "Beige Mix"],
    stock: 40,
    rating: 4.5,
    reviewsCount: 18,
    images: [
      "https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "",
    frequentlyBoughtWith: ["8"] // Daisy Chain Garland
  },
  {
    id: "7",
    name: "Waffle Stitch Cushion Cover",
    category: "home decor",
    price: 38.00,
    description: "Enhance your living space with the Waffle Stitch Cushion Cover, hand-crocheted from chunky premium acrylic yarn. The deep waffle texture provides both visual appeal and a plush feel. Features a hidden wooden button closure on the back for easy insertion and removal of a standard 18x18 inch pillow insert. Machine wash inside out on a delicate cycle, tumble dry low, or lay flat to dry to keep fibers soft.",
    colors: ["Ivory", "Soft Brown", "Charcoal"],
    stock: 8,
    rating: 4.7,
    reviewsCount: 15,
    images: [
      "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "",
    frequentlyBoughtWith: ["8"] // Daisy Chain Garland
  },
  {
    id: "8",
    name: "Daisy Chain Garland",
    category: "home decor",
    price: 24.00,
    description: "Bring the beauty of a spring meadow indoors with our Daisy Chain Garland. Hand-crocheted with fine mercerized cotton thread, this six-foot garland features nine detailed daisy blossoms with golden centers. Perfect for draping over mantels, headboards, nursery shelves, or party tables. Gently spot clean with a damp cloth when needed, avoid pulling or stretching the delicate chain loops, and store flat to prevent tangles.",
    colors: ["Classic White", "Pastel Rainbow", "Autumn Mix"],
    stock: 18,
    rating: 4.9,
    reviewsCount: 27,
    images: [
      "https://images.unsplash.com/photo-1527030280862-64139fbe04ca?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "New",
    frequentlyBoughtWith: ["6"] // Sweet Clover Coaster Set
  },
  {
    id: "9",
    name: "Velvet Scrunchie Bundle",
    category: "accessories",
    price: 19.00,
    description: "Elevate your updos with our Velvet Scrunchie Bundle, featuring three luxurious scrunchies crocheted around high-elasticity hair bands using premium velvet yarn. These scrunchies offer a gentle, snag-free hold that prevents hair breakage while adding a chic, vintage touch to any hairstyle. Set includes shades of cream, blush, and deep rose. Hand wash in cold water with mild shampoo, squeeze gently, and lay flat to dry.",
    colors: ["Blush Pack", "Forest Pack", "Earth Pack"],
    stock: 30,
    rating: 4.8,
    reviewsCount: 64,
    images: [
      "https://images.unsplash.com/photo-1589710780477-16155042bc55?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "Bestseller",
    frequentlyBoughtWith: ["3"] // Cozy Cable Headband
  },
  {
    id: "10",
    name: "Bella the Bunny Plush",
    category: "toys",
    price: 28.00,
    description: "Bella the Bunny is a sweet, handmade plush toy crocheted with premium combed cotton yarn. Featuring floppy ears, a custom knit floral collar, and hypoallergenic polyfill stuffing, Bella is the perfect heirloom gift for baby showers, birthdays, or Easter. Safety eyes are reinforced inside for child safety. Spot clean only with warm water and mild detergent; do not machine wash or tumble dry to preserve shape.",
    colors: ["Ivory White", "Soft Lilac", "Peach Fuzz"],
    stock: 10,
    rating: 4.9,
    reviewsCount: 22,
    images: [
      "https://images.unsplash.com/photo-1535572290543-960a8979e5e6?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "",
    frequentlyBoughtWith: ["2"] // Cloud 9 Baby Blanket
  },
  {
    id: "11",
    name: "Luna Crescent Shawl",
    category: "accessories",
    price: 85.00,
    description: "Drape yourself in elegance with the Luna Crescent Shawl, hand-crocheted with a luxurious mohair and silk blend yarn. This lightweight, airy shawl features an intricate lace fan pattern that cascades gracefully, adding sophistication to any outfit, from casual wear to formal attire. Measures 65 inches across. Hand wash only in cool water with wool wash, block pins to shape, and air dry flat to maintain lace structure.",
    colors: ["Sage Green", "Dusty Blush", "Classic Cream"],
    stock: 3, // Shows "Only X left!" because stock <= 5
    rating: 4.8,
    reviewsCount: 11,
    images: [
      "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "Limited",
    frequentlyBoughtWith: ["4"] // Boho Tassel Crossbody
  },
  {
    id: "12",
    name: "Forest Fern Hanging Basket",
    category: "home decor",
    price: 34.00,
    description: "Add a touch of trailing greenery to your home without the maintenance. The Forest Fern Hanging Basket is hand-crocheted from organic cotton yarn, featuring a hanging planter basket with five realistic, trailing crocheted fern fronds. Complete with a wooden ring for easy hanging from ceilings or hooks. Dust lightly with a feather duster or spot clean leaves with a damp cloth; do not machine wash.",
    colors: ["Olive Green", "Forest Green", "Emerald Green"],
    stock: 14,
    rating: 4.7,
    reviewsCount: 29,
    images: [
      "https://images.unsplash.com/photo-1545241047-6083a3684587?auto=format&fit=crop&q=80&w=600",
      "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&q=80&w=600"
    ],
    badge: "",
    frequentlyBoughtWith: ["6"] // Sweet Clover Coaster Set
  }
];
