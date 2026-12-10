// Supabase "ébresztő": az ingyenes Supabase projektet 7 nap inaktivitás után szünetelteti.
// A Vercel ütemezett feladata (vercel.json → crons) 6 naponta (a hónap 1., 7., 13., 19., 25., 31. napján) meghívja ezt a végpontot,
// ami egy-egy apró lekérdezést futtat a táblákon, így az adatbázis mindig "aktív" marad.
// Semmit nem ír és nem ad vissza adatot.

const { sb } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  // Ha a Vercelen be van állítva CRON_SECRET, csak az ütemező hívhatja
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ ok: false });
  const out = {};
  for (const t of ['kivitelek', 'ajanlatkeresek', 'foglalasok', 'felhasznalok']) {
    try { await sb(`${t}?select=created_at&limit=1`, { method: 'GET' }); out[t] = 'ok'; }
    catch (e) { out[t] = 'hiba'; }
  }
  return res.status(200).json({ ok: true, ido: new Date().toISOString(), tablak: out });
};
