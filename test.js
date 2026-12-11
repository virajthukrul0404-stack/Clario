const apiKey = process.env.METERED_API_KEY;
const domain = process.env.METERED_DOMAIN || "clario-ed-tech.metered.live";

if (!apiKey) {
  console.error("Set METERED_API_KEY in environment before running test.js");
  process.exit(1);
}

fetch(`https://${domain}/api/v1/turn/credentials?apiKey=${encodeURIComponent(apiKey)}`)
  .then((r) => r.json())
  .then(console.log)
  .catch(console.error);
