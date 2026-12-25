module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ success: false });
  try {
    const { token } = req.body || {};
    if (!token) return res.status(400).json({ success: false });
    const body = new URLSearchParams({
      secret: process.env.TURNSTILE_SECRET_KEY,
      response: token,
    });
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = await r.json();
    return res.status(data.success ? 200 : 403).json({ success: !!data.success });
  } catch (e) {
    return res.status(500).json({ success: false });
  }
};
