import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import db, { initDatabase } from './db.js';
import {
  getMailerStatus,
  sendInquiryNotification,
  sendNewsletterNotification
} from './mailer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', (req, res) => {
  try {
    const row = db.prepare('SELECT 1 as ok').get();
    res.json({
      status: 'ok',
      database: row?.ok === 1 ? 'connected' : 'error',
      mailer: getMailerStatus(),
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// Textile products catalog
app.get('/api/textiles', (req, res) => {
  try {
    const { category, q, featured } = req.query;
    const conditions = [];
    const params = {};

    if (category && category !== 'All') {
      conditions.push('category = @category');
      params.category = String(category);
    }

    if (featured === '1' || featured === 'true') {
      conditions.push('featured = 1');
    }

    if (q && String(q).trim()) {
      conditions.push('(title LIKE @q OR short_description LIKE @q OR fabric_composition LIKE @q OR category LIKE @q)');
      params.q = `%${String(q).trim()}%`;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const items = db
      .prepare(`SELECT * FROM textile_products ${whereClause} ORDER BY featured DESC, id ASC`)
      .all(params);

    res.json({ items });
  } catch (err) {
    console.error('GET /api/textiles error:', err);
    res.status(500).json({ error: 'Failed to load textile products.' });
  }
});

app.get('/api/textiles/:id', (req, res) => {
  try {
    const idParam = req.params.id;
    const item = /^\d+$/.test(idParam)
      ? db.prepare('SELECT * FROM textile_products WHERE id = ?').get(Number(idParam))
      : db.prepare('SELECT * FROM textile_products WHERE slug = ?').get(idParam);

    if (!item) {
      return res.status(404).json({ error: 'Textile product not found.' });
    }
    res.json({ item });
  } catch (err) {
    console.error('GET /api/textiles/:id error:', err);
    res.status(500).json({ error: 'Failed to load textile product.' });
  }
});

// Articles / Blog insights
app.get('/api/articles', (req, res) => {
  try {
    const { category, limit } = req.query;
    const conditions = [];
    const params = {};

    if (category && category !== 'All') {
      conditions.push('category = @category');
      params.category = String(category);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const limitClause = limit && Number(limit) > 0 ? `LIMIT ${Math.min(Number(limit), 50)}` : '';
    const items = db
      .prepare(`SELECT * FROM articles ${whereClause} ORDER BY id ASC ${limitClause}`)
      .all(params);

    res.json({ items });
  } catch (err) {
    console.error('GET /api/articles error:', err);
    res.status(500).json({ error: 'Failed to load articles.' });
  }
});

app.get('/api/articles/:id', (req, res) => {
  try {
    const idParam = req.params.id;
    const item = /^\d+$/.test(idParam)
      ? db.prepare('SELECT * FROM articles WHERE id = ?').get(Number(idParam))
      : db.prepare('SELECT * FROM articles WHERE slug = ?').get(idParam);

    if (!item) {
      return res.status(404).json({ error: 'Article not found.' });
    }
    res.json({ item });
  } catch (err) {
    console.error('GET /api/articles/:id error:', err);
    res.status(500).json({ error: 'Failed to load article.' });
  }
});

// Testimonials
app.get('/api/testimonials', (req, res) => {
  try {
    const items = db.prepare('SELECT * FROM testimonials ORDER BY id ASC').all();
    res.json({ items });
  } catch (err) {
    console.error('GET /api/testimonials error:', err);
    res.status(500).json({ error: 'Failed to load testimonials.' });
  }
});

// Contact form submission -> saved in SQLite and emailed to roggerapperales@gmail.com
app.post('/api/contact', async (req, res) => {
  try {
    const {
      name,
      email,
      phone = '',
      vertical = '',
      interests = null,
      subject,
      message,
      product_id = null
    } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ error: 'Name is required.' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: 'A valid email address is required.' });
    }
    if (!subject || !String(subject).trim()) {
      return res.status(400).json({ error: 'Subject is required.' });
    }
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const rawInterests = Array.isArray(interests)
      ? interests
      : Array.isArray(vertical)
        ? vertical
        : String(vertical || '')
            .split(',')
            .map((v) => v.trim());

    const normalizedVertical = [...new Set(rawInterests.map((v) => String(v || '').trim()).filter(Boolean))].join(', ');

    let validProductId = null;
    let selectedProduct = null;
    if (product_id !== null && product_id !== undefined && product_id !== '') {
      const parsedId = Number(product_id);
      if (Number.isInteger(parsedId) && parsedId > 0) {
        const exists = db.prepare('SELECT * FROM textile_products WHERE id = ?').get(parsedId);
        if (exists) {
          validProductId = parsedId;
          selectedProduct = exists;
        }
      }
    }

    const stmt = db.prepare(`
      INSERT INTO inquiries (name, email, phone, vertical, subject, message, product_id)
      VALUES (@name, @email, @phone, @vertical, @subject, @message, @product_id)
    `);

    const info = stmt.run({
      name: String(name).trim(),
      email: String(email).trim(),
      phone: String(phone || '').trim(),
      vertical: normalizedVertical,
      subject: String(subject).trim(),
      message: String(message).trim(),
      product_id: validProductId
    });

    const created = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(info.lastInsertRowid);
    const emailResult = await sendInquiryNotification(created, selectedProduct);

    res.status(201).json({
      success: true,
      message: 'Your inquiry has been received and saved.',
      email_sent: emailResult.sent,
      email_recipient: emailResult.recipient,
      inquiry: created
    });
  } catch (err) {
    console.error('POST /api/contact error:', err);
    res.status(500).json({ error: 'Failed to submit contact form.' });
  }
});

// Admin: List inquiries from SQLite
app.get('/api/inquiries', (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT i.*, p.title as product_title
      FROM inquiries i
      LEFT JOIN textile_products p ON i.product_id = p.id
    `;
    const params = {};
    if (status && status !== 'all') {
      query += ' WHERE i.status = @status';
      params.status = String(status);
    }
    query += ' ORDER BY i.id DESC';

    const items = db.prepare(query).all(params);
    res.json({ items });
  } catch (err) {
    console.error('GET /api/inquiries error:', err);
    res.status(500).json({ error: 'Failed to load inquiries.' });
  }
});

app.patch('/api/inquiries/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const { status } = req.body || {};
    const allowed = ['new', 'in_progress', 'resolved'];
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${allowed.join(', ')}` });
    }

    const result = db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status, id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }

    const updated = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
    res.json({ inquiry: updated });
  } catch (err) {
    console.error('PATCH /api/inquiries/:id error:', err);
    res.status(500).json({ error: 'Failed to update inquiry.' });
  }
});

app.delete('/api/inquiries/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid inquiry ID.' });
    }

    const result = db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/inquiries/:id error:', err);
    res.status(500).json({ error: 'Failed to delete inquiry.' });
  }
});

// Newsletter subscription
app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const normalized = String(email).trim().toLowerCase();
    const existing = db.prepare('SELECT id FROM newsletter_subscribers WHERE email = ?').get(normalized);
    if (existing) {
      return res.json({ success: true, message: 'You are already subscribed to our textile updates.' });
    }

    db.prepare('INSERT INTO newsletter_subscribers (email) VALUES (?)').run(normalized);
    const emailResult = await sendNewsletterNotification(normalized);

    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing to Rogger Apparels updates!',
      email_sent: emailResult.sent
    });
  } catch (err) {
    console.error('POST /api/newsletter error:', err);
    res.status(500).json({ error: 'Failed to subscribe.' });
  }
});

// In production, serve the built SvelteKit node handler if present
const svelteHandlerPath = path.resolve(__dirname, '../frontend/build/handler.js');
if (process.env.NODE_ENV === 'production' && fs.existsSync(svelteHandlerPath)) {
  const { handler } = await import(pathToFileURL(svelteHandlerPath).href);
  app.use(handler);
}

app.listen(PORT, () => {
  const mailerStatus = getMailerStatus();
  console.log(`Rogger Apparels Node.js + SQLite server listening on http://localhost:${PORT}`);
  console.log(
    `[Mailer] Recipient: ${mailerStatus.recipient} | SMTP configured: ${mailerStatus.configured ? 'yes' : 'no (set SMTP_PASS in backend/.env)'}`
  );
});
