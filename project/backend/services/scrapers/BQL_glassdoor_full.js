// scrape_glassdoor_bql.js
// Usage: node scrape_glassdoor_bql.js
// Dependencies: node-fetch, cheerio, csv-writer
// Install: npm i node-fetch@2 cheerio csv-writer

const fetch = require('node-fetch');
const cheerio = require('cheerio');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const path = require('path');
const fs = require('fs');

const endpoint = "https://production-sfo.browserless.io/chrome/bql";
const token = process.env.BROWSERLESS_TOKEN || "2TQXvJMPNdf879v3460c2a0f37af74ce759e3b4399c66b6c2";

// Target Glassdoor URL (change if you want another page)
const targetUrl = "https://www.glassdoor.co.in/Interview/ION-Group-Interview-Questions-E1923000.htm";
// const targetUrl = "https://www.glassdoor.com/Job/new-york-software-engineer-jobs-SRCH_IL.0,8_IC1132348_KO9,26.htm";


// BQL query: navigate to page and extract the body HTML (aliasing html -> body)
const bqlQuery = `
mutation scraping_example {
  goto(url: "${targetUrl}", waitUntil: networkIdle) {
    status
  }
  body: html(selector: "body") {
    html
  }
}
`;

/**
 * Call Browserless BQL and return the rendered body HTML string.
 */
async function fetchHTMLFromBQL() {
  const url = `${endpoint}?token=${token}`;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: bqlQuery, variables: {} }),
      // optional: set a timeout by wrapping fetch in a Promise.race if needed
    });

    const text = await res.text();
    console.log("BQL raw response (truncated):\n", text?.slice?.(0, 600));

    if (!res.ok) {
      console.error(`Browserless returned status ${res.status}. Full response:\n`, text);
      throw new Error(`Browserless error: ${res.status}`);
    }

    let json;
    try {
      json = JSON.parse(text);
    } catch (err) {
      console.error("Failed to parse JSON from Browserless. Raw response:\n", text);
      throw err;
    }

    // Based on the alias 'body: html(...)' in the mutation above:
    const html = json?.data?.body?.html ?? null;
    if (!html) {
      console.error("No html found in BQL response. Parsed JSON:\n", JSON.stringify(json, null, 2));
      return null;
    }

    return html;
  } catch (err) {
    console.error("Error fetching HTML from Browserless:", err.message || err);
    throw err;
  }
}

/**
 * Extract job listings using cheerio.
 * The selectors below are taken from the docs you pasted. Glassdoor uses dynamic classes,
 * so you might need to update selectors if Glassdoor changes their markup.
 */
function extractJobListings(html) {
  const $ = cheerio.load(html);
  const jobListings = [];

  // Example selectors taken from the docs you shared
  $('.JobCard_jobCardContent__JQ5Rq').each((_, element) => {
    const jobTitle = $(element).find('a.JobCard_jobTitle__GLyJ1').text().trim();
    const companyName = $(element).find('span.EmployerProfile_compactEmployerName__9MGcV').text().trim();
    const location = $(element).find('div.JobCard_location__Ds1fM').text().trim();
    const salary = $(element).find('div.JobCard_salaryEstimate__QpbTW').text().trim();
    const description = $(element).find('div.JobCard_jobDescriptionSnippet__l1tnl').text().trim();

    if (jobTitle || companyName || location) {
      jobListings.push({ jobTitle, companyName, location, salary, description });
    }
  });

  // Fallback: if the above selector found nothing, try a more generic approach
  if (jobListings.length === 0) {
    console.warn("No job cards found with the primary selector. Trying fallback selectors...");
    // Generic fallback — pick likely card containers
    $('article, li, div').each((_, el) => {
      const text = $(el).text().toLowerCase();
      if (text.includes('software engineer') && text.includes('new york')) {
        // loosely attempt extraction
        const jobTitle = $(el).find('a').first().text().trim().slice(0, 200);
        const companyName = $(el).find('span').first().text().trim().slice(0, 200);
        const location = $(el).find('div:contains("New York")').first().text().trim();
        if (jobTitle || companyName || location) {
          jobListings.push({
            jobTitle: jobTitle || '',
            companyName: companyName || '',
            location: location || '',
            salary: '',
            description: $(el).text().trim().slice(0, 400)
          });
        }
      }
    });
  }

  return jobListings;
}

/**
 * Write job listings to CSV
 */
async function writeToCSV(jobListings, outPath = 'job_listings_bql.csv') {
  if (!jobListings || jobListings.length === 0) {
    console.log("No job listings to write to CSV.");
    return;
  }

  const csvWriter = createCsvWriter({
    path: outPath,
    header: [
      { id: 'jobTitle', title: 'Job Title' },
      { id: 'companyName', title: 'Company Name' },
      { id: 'location', title: 'Location' },
      { id: 'salary', title: 'Salary' },
      { id: 'description', title: 'Description' },
    ],
  });

  await csvWriter.writeRecords(jobListings);
  console.log(`Wrote ${jobListings.length} records to ${outPath}`);
}

/**
 * Main runner
 */
(async () => {
  try {
    console.log("Starting Glassdoor scrape (BQL) for:", targetUrl);

    // 1) fetch rendered HTML
    const html = await fetchHTMLFromBQL();
    if (!html) {
      console.error("No HTML returned; aborting.");
      return;
    }

    // Optional: save a snapshot of the HTML for debugging
    try {
      const debugPath = path.join(__dirname, 'debug_glassdoor_body.html');
      fs.writeFileSync(debugPath, html, 'utf8');
      console.log("Saved HTML snapshot to", debugPath);
    } catch (err) {
      console.warn("Could not write debug snapshot:", err.message || err);
    }

    // 2) parse with cheerio
    const jobListings = extractJobListings(html);
    console.log("Extracted job listings count:", jobListings.length);

    // 3) write to CSV
    await writeToCSV(jobListings);

    console.log("Done.");
  } catch (err) {
    console.error("Fatal error in scraping flow:", err.message || err);
  }
})();
