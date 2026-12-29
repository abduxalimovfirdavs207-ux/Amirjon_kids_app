const crypto = require('crypto');
const E = process.env;
const URL_ = E.KV_REST_API_URL || E.UPSTASH_REDIS_REST_URL;
const KEY = E.KV_REST_API_TOKEN || E.UPSTASH_REDIS_REST_TOKEN;

async function db(...cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}
// Telegram initData imzosini tekshirish
function getUser(data) {
  const p = new URLSearchParams(data || '');
  const hash = p.get('hash'); p.delete('hash');
  const str = [...p].map(([k, v]) => k + '=' + v).sort().join('\n');
  const secret = crypto.createHmac('sha256', 'WebAppData').update(E.BOT_TOKEN).digest();
  const sign = crypto.createHmac('sha256', secret).update(str).digest('hex');
  if (sign !== hash || Date.now() / 1000 - p.get('auth_date') > 86400) return null;
  return JSON.parse(p.get('user') || 'null');
}
async function products() {
  const a = (await db('HVALS', 'products')) || [];
  return a.map(x => JSON.parse(x)).sort((x, y) => y.id - x.id);
}
const clean = (v, n) => String(v || '').trim().slice(0, n);

module.exports = async (req, res) => {
  try {
    if (!URL_ || !KEY || !E.BOT_TOKEN || !E.ADMIN_ID) return res.status(500).json({ error: 'Sozlamalar to‘liq emas (qo‘llanmaga qarang)' });
    if (req.method === 'GET') {
      if (req.query.img) {
        const img = await db('GET', 'img:' + req.query.img);
        if (!img) return res.status(404).end();
        res.setHeader('Content-Type', 'image/jpeg');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.end(Buffer.from(img, 'base64'));
      }
      const u = getUser(req.headers['x-init-data']);
      return res.json({ products: await products(), admin: !!u && String(u.id) === E.ADMIN_ID.trim() });
    }
    const u = getUser(req.headers['x-init-data']);
    if (!u) return res.status(401).json({ error: 'Ilovani Telegram ichidan qayta oching' });
    const b = req.body || {};
    if (b.action === 'order') {
      const all = await products();
      const lines = []; let total = 0;
      for (const i of (b.items || []).slice(0, 30)) {
        const p = all.find(x => x.id === i.id);
        const q = Math.min(20, Math.max(1, parseInt(i.qty) || 1));
        if (!p) return res.status(400).json({ error: 'Savatdagi mahsulot sotuvda yo‘q. Uni o‘chiring.' });
        total += p.price * q;
        lines.push(`• ${p.name}, o‘lcham: ${clean(i.size, 20) || '-'} × ${q} = ${p.price * q} so‘m`);
      }
      const name = clean(b.name, 60), phone = clean(b.phone, 30), address = clean(b.address, 200);
      if (!lines.length || !name || !phone || !address) return res.status(400).json({ error: 'Hamma maydonni to‘ldiring' });
      const text = `🛍 Yangi buyurtma\n\n${lines.join('\n')}\n\nJami: ${total} so‘m\n\nIsm: ${name}\nTelefon: ${phone}\nManzil: ${address}\nTelegram: ${u.username ? '@' + u.username : 'ID ' + u.id}`;
      const r = await fetch(`https://api.telegram.org/bot${E.BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: E.ADMIN_ID.trim(), text }) });
      if (!r.ok) return res.status(502).json({ error: 'Buyurtma yuborilmadi. Birozdan so‘ng urinib ko‘ring.' });
      return res.json({ ok: true });
    }
    if (String(u.id) !== E.ADMIN_ID.trim()) return res.status(403).json({ error: 'Ruxsat yo‘q' });
    if (b.action === 'delete') {
      await db('HDEL', 'products', b.id); await db('DEL', 'img:' + b.id);
      return res.json({ ok: true });
    }
    if (b.action === 'save') {
      const id = Number(b.id) || Date.now();
      const old = await db('HGET', 'products', id);
      const p = { id, name: clean(b.name, 80), price: Math.round(Number(b.price)), cat: clean(b.cat, 30), sizes: clean(b.sizes, 100), v: old ? JSON.parse(old).v : 0 };
      if (!p.name || !(p.price > 0)) return res.status(400).json({ error: 'Nom va narxni kiriting' });
      if (b.image) { await db('SET', 'img:' + id, clean(b.image, 600000)); p.v = Date.now(); }
      await db('HSET', 'products', id, JSON.stringify(p));
      return res.json({ ok: true });
    }
    res.status(400).json({ error: 'Noma’lum amal' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Server xatosi. Qayta urinib ko‘ring.' });
  }
};
