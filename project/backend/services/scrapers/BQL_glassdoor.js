const fetch = require('node-fetch');

const endpoint = "https://production-sfo.browserless.io/chrome/bql";
const token = "2TQXvJMPNdf879v3460c2a0f37af74ce759e3b4399c66b6c2";

const bqlQuery = `
mutation scraping_example {
  goto(url: "https://www.glassdoor.com/Job/new-york-software-engineer-jobs-SRCH_IL.0,8_IC1132348_KO9,26.htm") {
    status
  }
  body: html(selector: "body") {
    html
  }
}
`;

async function fetchHTML() {
  const res = await fetch(`${endpoint}?token=${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: bqlQuery, variables: {} })
  });

  const text = await res.text();
  console.log("\nRAW RESPONSE:\n", text);

  let json;
  try {
    json = JSON.parse(text);
  } catch {
    console.log("NOT JSON → Browserless error response:\n", text);
    return null;
  }

  console.log("\nPARSED JSON:\n", JSON.stringify(json, null, 2));

  return json?.data?.body?.html;
}

fetchHTML().then(html => {
  console.log("\nFINAL HTML:\n", html?.slice?.(0, 500)); // preview
});


