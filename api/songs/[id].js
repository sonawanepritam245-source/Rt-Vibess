const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");
const { toPublicSong } = require("./index");

module.exports = async (req, res) => {
  const { id } = req.query;

  if (req.method === "GET") {
    const { data, error } = await supabaseAdmin.from("songs").select("*").eq("id", id).maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: "Song not found." });
    return res.status(200).json(toPublicSong(data));
  }

  if (req.method === "PUT") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { data: existing } = await supabaseAdmin.from("songs").select("*").eq("id", id).maybeSingle();
    if (!existing) return res.status(404).json({ error: "Song not found." });

    const { title, artist, album, genre, language, duration, coverUrl, audioUrl } = req.body || {};
    const next = {
      title: title !== undefined ? title.trim() : existing.title,
      artist: artist !== undefined ? artist.trim() : existing.artist,
      album: album !== undefined ? album.trim() : existing.album,
      genre: genre !== undefined ? genre.trim() : existing.genre,
      language: language !== undefined ? language.trim().toLowerCase() : existing.language,
      duration: duration !== undefined ? Number(duration) || 0 : existing.duration,
      cover_url: coverUrl !== undefined ? coverUrl : existing.cover_url,
      audio_url: audioUrl !== undefined ? audioUrl : existing.audio_url,
    };

    const { data, error } = await supabaseAdmin.from("songs").update(next).eq("id", id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(toPublicSong(data));
  }

  if (req.method === "DELETE") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { error } = await supabaseAdmin.from("songs").delete().eq("id", id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).json({ error: "Method not allowed." });
};
