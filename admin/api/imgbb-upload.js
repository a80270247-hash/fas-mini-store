import { createClient } from '@supabase/supabase-js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  try {
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'Admin login required.' });

    const supabaseUrl = process.env.VITE_SUPABASE_URL;
    const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
    const apiKey = process.env.IMGBB_API_KEY;
    if (!supabaseUrl || !supabaseAnonKey || !apiKey) {
      return res.status(500).json({ error: 'Image hosting is not configured on the server.' });
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { headers: { Authorization: `Bearer ${token}` } }
    });
    const { data: userData, error: authError } = await supabase.auth.getUser(token);
    if (authError || !userData?.user) {
      return res.status(401).json({ error: 'Your admin session is invalid. Please sign in again.' });
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userData.user.id)
      .maybeSingle();
    if (profileError || profile?.role !== 'admin') {
      return res.status(403).json({ error: 'Admin permission required. The signed-in account does not have admin access.' });
    }

    const { image, name, mimeType } = req.body || {};
    if (typeof image !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(image)) {
      return res.status(400).json({ error: 'A valid image file is required.' });
    }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
      return res.status(400).json({ error: 'Only JPG, PNG, and WebP images are supported.' });
    }
    if (Math.floor(image.length * 3 / 4) > 3 * 1024 * 1024) {
      return res.status(413).json({ error: 'ImgBB images must be 3 MB or smaller.' });
    }

    const form = new FormData();
    form.append('image', image);
    if (typeof name === 'string') {
      form.append('name', name.replace(/[^a-zA-Z0-9._-]/g, '-').slice(0, 80));
    }

    const uploadResponse = await fetch(
      'https://api.imgbb.com/1/upload?key=' + encodeURIComponent(apiKey),
      { method: 'POST', body: form }
    );
    const result = await uploadResponse.json();
    if (!uploadResponse.ok || !result?.success || !result?.data?.url) {
      return res.status(502).json({ error: result?.error?.message || 'ImgBB rejected the image upload.' });
    }

    return res.status(200).json({ url: result.data.url, displayUrl: result.data.display_url });
  } catch {
    return res.status(500).json({ error: 'Image upload failed. Please try again.' });
  }
}
