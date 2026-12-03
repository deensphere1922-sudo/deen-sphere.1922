import webpush from 'web-push';
import { db } from '../lib/firebase-admin.js';
import { getAuth } from 'firebase-admin/auth';

function validSubscription(s) {
  try {
    const u = new URL(s.endpoint);
    const h = u.hostname;

    return u.protocol === 'https:' &&
      !u.port &&
      !u.username &&
      !u.password &&
      (
        [
          'fcm.googleapis.com',
          'updates.push.services.mozilla.com',
          'web.push.apple.com',
          'android.googleapis.com'
        ].includes(h) ||
        h.endsWith('.notify.windows.com') ||
        h.endsWith('.push.apple.com')
      );
  } catch {
    return false;
  }
}

export default async function handler(req, res) {

  if (req.method !== 'POST') {
    return res.status(405).send('Method not allowed');
  }

  const token = req.headers.authorization;

  if (!token?.startsWith('Bearer ')) {
    return res.status(401).send('Unauthorized');
  }

  let uid;

  try {
    const decoded = await getAuth().verifyIdToken(
      token.slice(7), true
    );

    uid = decoded.uid;

  } catch {
    return res.status(401).send('Invalid token');
  }

  try {

    webpush.setVapidDetails(
      'mailto:deensphere1922@gmail.com',
      process.env.VAPID_PUBLIC_KEY,
      process.env.VAPID_PRIVATE_KEY
    );

    // Prevent repeated test requests
    const rateRef = db.collection('users')
      .doc(uid)
      .collection('data')
      .doc('push_test_rate');

    const allowed = await db.runTransaction(async tx => {
      const snap = await tx.get(rateRef);
      const last = snap.data()?.lastTest || 0;

      if (Date.now() - last < 60000) {
        return false;
      }

      tx.set(rateRef, { lastTest: Date.now() });
      return true;
    });

    if (!allowed) {
      return res.status(429).send(
        'Only one test per minute is allowed.'
      );
    }

    const snapshot = await db.collection('users')
      .doc(uid)
      .collection('push_subscriptions')
      .get();

    const subscriptions = snapshot.docs.filter(
      doc => validSubscription(doc.data().subscription)
    );

    if (!subscriptions.length) {
      return res.status(404).json({
        message: 'No active subscriptions found.'
      });
    }

   const isCheck = req.body?.kind === 'check';

const payload = {
  title: isCheck
    ? '🕌 Dhuhr Check'
    : '🕌 Dhuhr Prayer',

  body: isCheck
    ? 'Did you offer Dhuhr? Tap to log your prayer now.'
    : 'Time for Dhuhr. Take a break and reconnect with Allah.',

  prayer: 'dhuhr',
  kind: isCheck ? 'check' : 'time',
  targetTime: Date.now(),
  icon: '/Deensphere_app_icon.png',
  url: '/',
  tag: 'test-dhuhr-' + Date.now()
};

    const results = await Promise.allSettled(
      subscriptions.map(async doc => {

        const sub = doc.data().subscription;

        await webpush.sendNotification(
          sub,
          JSON.stringify(payload),
          {
            TTL: 60,
            urgency: 'high'
          }
        );

        return new URL(sub.endpoint).hostname;
      })
    );

    const accepted = results.filter(
      r => r.status === 'fulfilled'
    );

    return res.status(accepted.length ? 200 : 502).json({
      registeredDevices: subscriptions.length,
      accepted: accepted.length,
      failed: results.length - accepted.length,
      providers: accepted.map(r => r.value)
    });

  } catch (error) {
    console.error('TEST PUSH FAILED:', error.message);

    return res.status(500).json({
      message: 'Test notification failed.'
    });
  }
}
