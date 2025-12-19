export default async function handler(req, res) {
  const API_KEY = process.env.OMDB_API_KEY;

  const queryString = new URLSearchParams(req.query).toString();

  const url = `https://www.omdbapi.com/?${queryString}&apikey=${API_KEY}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch movie data" });
  }
}
