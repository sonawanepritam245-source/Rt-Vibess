const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");

function toPublicSong(row) {
  return {
    id: row.id,
    title: row.title,
    artist: row.artist,
    album: row.album,
    genre: row.genre,
    language: row.language || "",
    duration: row.duration,
    cover: row.cover_url || null,
    audio: row.audio_url,
    order: row.sort_order,
    createdAt: row.created_at,
  };
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    const { data, error } = await supabaseAdmin
      .from("songs")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data.map(toPublicSong));
  }

  if (req.method === "POST") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { title, artist, album, genre, language, duration, coverUrl, audioUrl } = req.body || {};
    if (!title || !artist) return res.status(400).json({ error: "Title and artist are required." });
    if (!audioUrl) return res.status(400).json({ error: "audioUrl is required (upload the file to Supabase Storage first)." });

    const { data: maxRow } = await supabaseAdmin
      .from("songs")
      .select("sort_order")
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextOrder = (maxRow?.sort_order || 0) + 1;

    const { data, error } = await supabaseAdmin
      .from("songs")
      .insert({
        title: title.trim(),
        artist: artist.trim(),
        album: (album || "").trim(),
        genre: (genre || "").trim(),
        language: (language || "").trim().toLowerCase(),
        duration: Number(duration) || 0,
        cover_url: coverUrl || "",
        audio_url: audioUrl,
        sort_order: nextOrder,
        created_at: Date.now(),
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(toPublicSong(data));
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed." });
};

module.exports.toPublicSong = toPublicSong;
