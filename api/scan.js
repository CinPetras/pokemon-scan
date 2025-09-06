export default async function handler(req, res) {
  try {
    const { imageBase64 } = req.body;

    // 1. Send image to OpenAI Vision API
    const openaiRes = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "Identify this Pokémon card by name only." },
              { type: "image_url", image_url: { url: `data:image/jpeg;base64,${imageBase64}` } }
            ]
          }
        ]
      })
    });

    const json = await openaiRes.json();
    const cardName = json.choices[0].message.content.trim();

    // 2. Fetch card info from Pokémon TCG API
    const tcgRes = await fetch(`https://api.pokemontcg.io/v2/cards?q=name:${encodeURIComponent(cardName)}`, {
      headers: { "X-Api-Key": process.env.POKEMON_TCG_API_KEY }
    });
    const tcgJson = await tcgRes.json();
    const card = tcgJson.data[0];

    if (!card) return res.status(404).json({ error: "Card not found" });

    res.status(200).json({
      name: card.name,
      imageUrl: card.images.small,
      price: card.cardmarket?.prices?.averageSellPrice || "N/A"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}