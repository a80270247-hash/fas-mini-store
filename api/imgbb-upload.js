export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'ImgBB is not configured on the server.' });

  try {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    const contentType = req.headers['content-type'] || '';
    const boundary = contentType.match(/boundary=(?:"([^"]+)"|([^;]+))/i);
    if (!boundary) return res.status(400).json({ error: 'Invalid upload form.' });

    const parts = body.toString('binary').split('--' + (boundary[1] || boundary[2]));
    let fileBuffer = null;
    let mimeType = '';
    for (const part of parts) {
      const splitAt = part.indexOf('\r\n\r\n');
      if (splitAt < 0) continue;
      const headers = part.slice(0, splitAt);
      if (!/name="image"/i.test(headers)) continue;
      const match = headers.match(/content-type:\s*([^\r\n;]+)/i);
      mimeType = (match?.[1] || '').trim().toLowerCase();
      let raw = part.slice(splitAt + 4);
      raw = raw.replace(/\r\n$/, '');
      fileBuffer = Buffer.from(raw, 'binary');
      break;
    }

    if (!fileBuffer?.length) return res.status(400).json({ error: 'No image file received.' });
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      return res.status(415).json({ error: 'Only JPG, PNG, and WebP images are supported.' });
    }
    if (fileBuffer.length > 5 * 1024 * 1024) {
      return res.status(413).json({ error: 'Image must be 5 MB or smaller.' });
    }

    const form = new FormData();
    form.append('image', new Blob([fileBuffer], { type: mimeType }), 'product-image');
    const response = await fetch('https://api.imgbb.com/1/upload?key=' + encodeURIComponent(apiKey), {
      method: 'POST',
      body: form
    });
    const result = await response.json();
    if (!response.ok || !result?.success || !result?.data?.url) {
      return res.status(502).json({ error: result?.error?.message || 'ImgBB upload failed.' });
    }
    return res.status(200).json({ url: result.data.url, display_url: result.data.display_url });
  } catch (error) {
    return res.status(500).json({ error: error?.message || 'Image upload failed.' });
  }
}
