export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const path = Array.isArray(req.query.path)
    ? req.query.path.join("/")
    : String(req.query.path || "");

  const status = String(req.query.status || "");

  const isMatches = /^v4\/competitions\/[A-Z0-9]{1,10}\/matches$/.test(path);
  const isTeam = /^v4\/teams\/[0-9]+$/.test(path);

  if (!isMatches && !isTeam) {
    return res.status(400).json({ error: "Invalid path" });
  }

  if (isMatches && !["SCHEDULED", "IN_PLAY,PAUSED", "FINISHED"].includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const key = process.env.FOOTBALL_API_KEY;

  if (!key) {
    return res.status(500).json({ error: "API key not configured" });
  }

  const url = new URL("https://api.football-data.org/" + path);
  if (isMatches) url.searchParams.set("status", status);

  try {
    const response = await fetch(url, {
      headers: { "X-Auth-Token": key },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return res.status(response.status).json({
        error: "Football API request failed",
      });
    }

    const data = await response.json();

    res.setHeader(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=120"
    );

    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: "Football API unavailable" });
  }
}
