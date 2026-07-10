const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");
const { toPublicPlaylist } = require("./index");

async function getSongIds(playlistId) {
  const { data } = await supabaseAdmin
    .from("playlist_songs")
    .select("song_id")
    .eq("playlist_id", playlistId)
    .order("position", { ascending: true });
  return (data || []).map((r) => r.song_id);
}

module.exports = async (req, res) => {
  const { id } = req.query;

  if (req.method === "GET") {
    const { data, error } = await supabaseAdmin.from("playlists").select("*").eq("id", id).maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: "Playlist not found." });
    const songIds = await getSongIds(id);
    return res.status(200).json(toPublicPlaylist(data, songIds));
  }

  if (req.method === "PUT") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { data: existing } = await supabaseAdmin.from("playlists").select("*").eq("id", id).maybeSingle();
    if (!existing) return res.status(404).json({ error: "Playlist not found." });

    const { name, coverUrl } = req.body || {};
    const next = {
      name: name !== undefined ? name.trim() : existing.name,
      cover_url: coverUrl !== undefined ? coverUrl : existing.cover_url,
    };
    const { data, error } = await supabaseAdmin.from("playlists").update(next).eq("id", id).select().single();
    if (error) return res.status(500).json({ error: error.message });
    const songIds = await getSongIds(id);
    return res.status(200).json(toPublicPlaylist(data, songIds));
  }

  if (req.method === "DELETE") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { error } = await supabaseAdmin.from("playlists").delete().eq("id", id);
    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json({ ok: true });
  }

  res.setHeader("Allow", "GET, PUT, DELETE");
  return res.status(405).json({ error: "Method not allowed." });
};
