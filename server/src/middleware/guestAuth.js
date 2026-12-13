// Guest-first identity: the client generates a UUID, stores it in localStorage
// and sends it on every request as the X-Guest-Id header.
// Later, a real login (e.g. MojoAuth) can claim this ID so data follows the user.

const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function guestAuth(req, res, next) {
  const guestId = req.get('X-Guest-Id');

  if (!guestId || !UUID_V4.test(guestId)) {
    return res.status(401).json({ error: 'Missing or invalid X-Guest-Id header' });
  }

  req.userId = guestId.toLowerCase();
  next();
}
