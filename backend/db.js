import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'rogger.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS textile_products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      short_description TEXT NOT NULL,
      description TEXT NOT NULL,
      fabric_composition TEXT NOT NULL,
      gsm TEXT NOT NULL,
      moq TEXT NOT NULL,
      lead_time TEXT NOT NULL,
      origin TEXT NOT NULL,
      image_url TEXT NOT NULL,
      featured INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      excerpt TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      date_label TEXT NOT NULL,
      read_time TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      vertical TEXT NOT NULL,
      quote TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      result TEXT NOT NULL,
      image_url TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT DEFAULT '',
      vertical TEXT DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      product_id INTEGER,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (product_id) REFERENCES textile_products(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS newsletter_subscribers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  seedInitialData();
}

function seedInitialData() {
  const productCount = db.prepare('SELECT COUNT(*) as count FROM textile_products').get().count;
  if (productCount === 0) {
    const insertProduct = db.prepare(`
      INSERT INTO textile_products (
        title, slug, category, short_description, description,
        fabric_composition, gsm, moq, lead_time, origin, image_url, featured
      ) VALUES (
        @title, @slug, @category, @short_description, @description,
        @fabric_composition, @gsm, @moq, @lead_time, @origin, @image_url, @featured
      )
    `);

    const products = [
      {
        title: 'Heritage Combed Cotton Collection',
        slug: 'heritage-combed-cotton-collection',
        category: 'Premium Apparel',
        short_description: 'Ultra-soft, long-staple combed cotton apparel fabrics crafted for luxury shirting and casualwear.',
        description:
          'Woven from extra-long-staple combed organic cotton, this collection offers exceptional breathability, crisp drape, and high colorfastness. Ideal for premium retail labels, tailored shirting, and boutique capsule lines.',
        fabric_composition: '100% Organic Combed Cotton',
        gsm: '140 - 185 GSM',
        moq: '100 Meters / 50 Pieces',
        lead_time: '10 - 14 Business Days',
        origin: 'Tiruppur & Bengaluru, India',
        image_url: '/images/textile-hero.jpg',
        featured: 1
      },
      {
        title: 'Wholesale Twill & Chino Fabric Rolls',
        slug: 'wholesale-twill-chino-rolls',
        category: 'Bulk Trading',
        short_description: 'High-tensile cotton-stretch twill rolls engineered for commercial garment manufacturing.',
        description:
          'Engineered for durability and comfort, our bulk twill fabric rolls feature reactive dyeing, low shrinkage tolerances (<2%), and consistent batch-to-batch shade matching for high-volume apparel factories.',
        fabric_composition: '98% Cotton, 2% Elastane',
        gsm: '240 - 280 GSM',
        moq: '500 Meters',
        lead_time: '7 - 12 Business Days',
        origin: 'Coimbatore, India',
        image_url: '/images/bulk-trading.jpg',
        featured: 1
      },
      {
        title: 'Global Linen & Silk Blend Weaves',
        slug: 'global-linen-silk-blends',
        category: 'Global Sourcing',
        short_description: 'Curated European flax linen and Mulberry silk blends sourced directly from certified mills.',
        description:
          'Through our international mill partnerships, we bring lightweight linen-silk and viscose-linen blends suited for resort wear, summer suiting, and designer womenswear collections.',
        fabric_composition: '65% European Flax Linen, 35% Mulberry Silk',
        gsm: '130 - 160 GSM',
        moq: '150 Meters',
        lead_time: '14 - 21 Business Days',
        origin: 'Bengaluru & Global Partner Mills',
        image_url: '/images/global-sourcing.jpg',
        featured: 1
      },
      {
        title: 'Bespoke Private Label & Custom Orders',
        slug: 'bespoke-private-label-orders',
        category: 'Custom Orders',
        short_description: 'End-to-end custom weaving, Pantone dyeing, embroidery, and private-label garment finishing.',
        description:
          'Tailored to your exact brand specification: custom yarn counts, Pantone-matched dye lots, woven labels, hangtags, and ISO-audited quality inspection before dispatch.',
        fabric_composition: 'Custom Cotton, Bamboo, Tencel & Blends',
        gsm: '120 - 340 GSM (Custom)',
        moq: '200 Pieces / Custom Lot',
        lead_time: '18 - 25 Business Days',
        origin: 'Bengaluru Manufacturing Hub',
        image_url: '/images/custom-orders.jpg',
        featured: 1
      },
      {
        title: 'Heavyweight French Terry & Fleece',
        slug: 'heavyweight-french-terry-fleece',
        category: 'Bulk Trading',
        short_description: 'Loopback French terry and brushed fleece built for contemporary streetwear and athleisure.',
        description:
          'Pre-shrunk, enzyme-washed French terry knit with smooth face finish for crisp screen printing and embroidery. Available in 18+ stock-dyed seasonal colorways.',
        fabric_composition: '85% Ring-Spun Cotton, 15% Recycled Polyester',
        gsm: '320 - 400 GSM',
        moq: '300 Kg / 150 Pieces',
        lead_time: '10 - 15 Business Days',
        origin: 'Tiruppur, India',
        image_url: '/images/hero-apparel.jpg',
        featured: 0
      },
      {
        title: 'Artisanal Handloom Jacquard Series',
        slug: 'artisanal-handloom-jacquard-series',
        category: 'Premium Apparel',
        short_description: 'Intricate tonal jacquards and dobby textures designed for luxury occasionwear.',
        description:
          'Combining heritage Indian weaving techniques with modern loom precision, our jacquard series delivers subtle geometric and botanical surface textures for boutique labels.',
        fabric_composition: '70% Mercerized Cotton, 30% Viscose',
        gsm: '165 - 210 GSM',
        moq: '80 Meters',
        lead_time: '14 - 18 Business Days',
        origin: 'Karnataka & Gujarat, India',
        image_url: '/images/blog-1.jpg',
        featured: 0
      }
    ];

    const insertMany = db.transaction((items) => {
      for (const item of items) insertProduct.run(item);
    });
    insertMany(products);
  }

  const articleCount = db.prepare('SELECT COUNT(*) as count FROM articles').get().count;
  if (articleCount === 0) {
    const insertArticle = db.prepare(`
      INSERT INTO articles (
        title, slug, excerpt, content, category, date_label, read_time, image_url
      ) VALUES (
        @title, @slug, @excerpt, @content, @category, @date_label, @read_time, @image_url
      )
    `);

    const articles = [
      {
        title: 'Understanding Fabric GSM & Weave Selection for Apparel Brands',
        slug: 'understanding-fabric-gsm-weave-selection',
        excerpt:
          'Learn how GSM weight, yarn count, and weave structure impact drape, durability, and seasonal garment comfort.',
        content: `Selecting the right fabric starts well before cutting patterns. Grams per Square Meter (GSM) determines the weight, opacity, and seasonal suitability of a textile, while the weave or knit structure governs breathability and drape.

For warm-weather shirting and boutique tops, lightweight poplins and voiles between 110 and 150 GSM offer crisp airflow without feeling sheer. Mid-weight twills and French terries between 220 and 280 GSM provide the structure needed for chinos, overshirts, and year-round hoodies.

At Rogger Apparels Pvt Ltd, our sourcing specialists test every lot for dimensional stability, pilling resistance, and colorfastness under ISO-aligned protocols so your production runs stay consistent across every reorder.`,
        category: 'Textile Guide',
        date_label: 'Jan 15, 2026',
        read_time: '5 min read',
        image_url: '/images/blog-1.jpg'
      },
      {
        title: 'Scaling Wholesale Apparel Sourcing Without Compromising Quality',
        slug: 'scaling-wholesale-apparel-sourcing',
        excerpt:
          'Discover proven supply-chain practices for managing bulk textile orders, shade consistency, and on-time delivery.',
        content: `Moving from small-batch boutique runs to commercial bulk textile procurement introduces new operational challenges: dye-lot variation, shrinkage tolerances, and customs timelines.

To protect brand consistency, always approve lab dips and strike-offs under standardized D65 lighting before bulk dyeing begins. Establishing clear AQL inspection benchmarks at the fabric roll stage prevents costly defects on the sewing floor.

Our Bengaluru and Tiruppur textile desks coordinate mill scheduling, pre-shipment quality audits, and consolidated logistics for over 5,000 wholesale and retail clients.`,
        category: 'Bulk Sourcing',
        date_label: 'Jan 10, 2026',
        read_time: '7 min read',
        image_url: '/images/blog-2.jpg'
      },
      {
        title: 'Sustainable Fibers & Certifications Shaping Modern Textiles',
        slug: 'sustainable-fibers-certifications-modern-textiles',
        excerpt:
          'How organic cotton, European flax linen, and traceable dyeing processes are transforming global fashion supply chains.',
        content: `Consumers and global retailers increasingly expect full transparency from fiber to finished garment. Certified organic cotton, closed-loop lyocell, and low-liquor-ratio reactive dyeing drastically reduce water consumption and chemical runoff.

Integrating sustainable textiles doesn't mean sacrificing hand-feel or longevity. Extra-long-staple organic cotton actually produces smoother yarns with superior tensile strength compared to conventional short-staple blends.

Rogger Apparels works directly with audited mills to deliver traceable, skin-safe fabrics ready for domestic retail and international export.`,
        category: 'Sustainability',
        date_label: 'Jan 5, 2026',
        read_time: '6 min read',
        image_url: '/images/blog-3.jpg'
      },
      {
        title: 'Custom Private Label Production: From Tech Pack to Delivery',
        slug: 'custom-private-label-production-guide',
        excerpt:
          'A practical checklist for fashion founders launching custom-dyed fabrics and private-label garment lines.',
        content: `Launching a private-label collection requires clear communication between design and manufacturing. A detailed tech pack — covering fabric spec, Pantone codes, measurements, stitch density, and trim placement — eliminates guesswork during sampling.

Start with a pre-production prototype to validate fit and wash performance before locking in bulk yardage. With flexible minimum order quantities starting at 200 pieces for custom runs, Rogger Apparels helps emerging and established labels bring distinct collections to market rapidly.`,
        category: 'Custom Orders',
        date_label: 'Dec 22, 2025',
        read_time: '5 min read',
        image_url: '/images/custom-orders.jpg'
      }
    ];

    const insertMany = db.transaction((items) => {
      for (const item of items) insertArticle.run(item);
    });
    insertMany(articles);
  }

  const testimonialCount = db.prepare('SELECT COUNT(*) as count FROM testimonials').get().count;
  if (testimonialCount === 0) {
    const insertTestimonial = db.prepare(`
      INSERT INTO testimonials (
        name, role, vertical, quote, rating, result, image_url
      ) VALUES (
        @name, @role, @vertical, @quote, @rating, @result, @image_url
      )
    `);

    const testimonials = [
      {
        name: 'Priya Sharma',
        role: 'Boutique Owner',
        vertical: 'Textiles',
        quote:
          "Rogger's textile quality is unmatched. Their bulk ordering process is seamless, and the fabrics have become the cornerstone of my boutique collection.",
        rating: 5,
        result: 'Premium partner for 3 years',
        image_url: '/images/client-priya.jpg'
      },
      {
        name: 'Sneha Reddy',
        role: 'Fashion Designer',
        vertical: 'Textiles',
        quote:
          'Working with Rogger has elevated my designs. Their global sourcing network gives me access to unique fabrics I couldn’t find elsewhere.',
        rating: 5,
        result: 'Exclusive fabric partner',
        image_url: '/images/client-sneha.jpg'
      },
      {
        name: 'Arjun Mehta',
        role: 'Apparel Brand Director',
        vertical: 'Bulk Trading',
        quote:
          'Every shipment from Rogger Apparels arrives with consistent GSM, crisp dye matching, and zero surprises. They are our go-to partner for seasonal production.',
        rating: 5,
        result: '99.4% on-time dispatch',
        image_url: '/images/client-arjun.jpg'
      }
    ];

    const insertMany = db.transaction((items) => {
      for (const item of items) insertTestimonial.run(item);
    });
    insertMany(testimonials);
  }
}

export default db;
