const { supabaseAdmin } = require("../../lib/supabaseClient");
const { requireAuth } = require("../_auth");

function toPublicPlaylist(row, songIds = []) {
  return {
    id: row.id,
    name: row.name,
    cover: row.cover_url || null,
    songIds,
    createdAt: row.created_at,
  };
}

module.exports = async (req, res) => {
  if (req.method === "GET") {
    const { data: playlists, error } = await supabaseAdmin
      .from("playlists")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return res.status(500).json({ error: error.message });

    const { data: links } = await supabaseAdmin
      .from("playlist_songs")
      .select("*")
      .order("position", { ascending: true });

    const result = playlists.map((p) => {
      const songIds = (links || [])
        .filter((l) => l.playlist_id === p.id)
        .map((l) => l.song_id);
      return toPublicPlaylist(p, songIds);
    });
    return res.status(200).json(result);
  }

  if (req.method === "POST") {
    const user = await requireAuth(req, res);
    if (!user) return;

    const { name, coverUrl } = req.body || {};
    if (!name || !name.trim()) return res.status(400).json({ error: "Playlist name is required." });

    const { data, error } = await supabaseAdmin
      .from("playlists")
      .insert({ name: name.trim(), cover_url: coverUrl || "", created_at: Date.now() })
      .select()
      .single();
    if (error) return res.status(500).json({ error: error.message });
    return res.status(201).json(toPublicPlaylist(data, []));
  }

  res.setHeader("Allow", "GET, POST");
  return res.status(405).json({ error: "Method not allowed." });
};

module.exports.toPublicPlaylist = toPublicPlaylist;
