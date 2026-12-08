
import { createHash, timingSafeEqual } from 'node:crypto';
import { db } from '../lib/firebase-admin.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const match = /^Bearer ([A-Za-z0-9_-]{1,128})\.([a-f0-9]{64})$/i.exec(req.headers.authorization || '');
  if (!match) return res.status(401).json({ error: 'Widget not connected' });
  const [, uid, secret] = match;
  try {
    const data = db.collection('users').doc(uid).collection('data');
    const access = (await data.doc('widget-access').get()).data();
    if (!access?.enabled || !/^[a-f0-9]{64}$/.test(access.hash || '') ||
        !Number.isFinite(access.expiresAt) || access.expiresAt <= Date.now()) {
      return res.status(401).json({ error: 'Widget access expired or revoked' });
    }
    const supplied = createHash('sha256').update(secret).digest();
    if (!timingSafeEqual(supplied, Buffer.from(access.hash, 'hex'))) {
      return res.status(401).json({ error: 'Widget not connected' });
    }
    const snapshot = (await data.doc('widget-export').get()).data();
    if (!snapshot?.value) return res.status(404).json({ error: 'Open Deen Sphere to sync' });
    return res.status(200).json(snapshot.value);
  } catch (e) {
    console.error('Widget data read failed:', e.code || 'unknown');
    return res.status(503).json({ error: 'Widget temporarily unavailable' });
  }
}
