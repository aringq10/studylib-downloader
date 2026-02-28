#!/usr/bin/env node

/*
    StudyLib document link downloader
    ---
    This script fetches the html document provided as the 1st arg
    and searches for an <iframe> element with a src attribute
    starting with '/viewer_next/web/study?'. It then extracts the url
    of the document from this src attribute and optionally downloads
    it to a filename given as the 2nd arg.
*/

const { createWriteStream } = require("fs");
const { pipeline } = require("stream/promises");

const NEEDLE = '/viewer_next/web/study?';
const programName = 'studylibfetch';
const usageMsg = `Usage: ${programName} <url> [-o <filename>]`;
const realUserSimulatedHeaders = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Accept": "application/pdf,*/*",
  "Referer": "https://duckduckgo.com/",
}

const url = process.argv[2];
let outputFile = "";
if (process.argv[2] == "-h" || process.argv[2] == "--help") {
    console.error(usageMsg);
    process.exit(0);
}
if (!url) {
    console.error(usageMsg);
    process.exit(1);
}

if (process.argv[3] === "-o") {
    const fname = process.argv[4];
    if (!fname) {
        console.error("Error: -o flag provided but no filename given.");
        console.error(usageMsg);
        process.exit(1);
    }
    outputFile = fname;
}

async function downloadToFile(url, filename) {
    const res = await fetch(url, {
        redirect: "follow",
        headers: realUserSimulatedHeaders
    });

    if (!res.ok) throw new Error(`HTTP ${res.status} for ${res.url}`);
    if (!res.body) throw new Error("No response body");

    await pipeline(res.body, createWriteStream(filename));
    console.log(`\nSaved to ./${filename}`);
}

(async () => {
    const res = await fetch(url, {
        redirect: "follow",
        headers: realUserSimulatedHeaders
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const html = await res.text();

    // Find <iframe ... src="...NEEDLE..."> or src='...'
    const re = /<iframe\b[^>]*\bsrc\s*=\s*(['"])(.*?)\1[^>]*>/gi;

    let m;
    while ((m = re.exec(html)) !== null) {
        const src = m[2];
        if (src.includes(NEEDLE)) {
            const file = new URLSearchParams(src.split('?')[1] || '').get('file');
            const url = "https:" + file;
            console.log("Document link:\n    https://" + file.slice(2));

            if (outputFile) {
                downloadToFile(url, outputFile).catch((e) => {
                    console.error("Error downloading document:");
                    console.error(e.message || e);
                    process.exit(1);
                });
            }
            return;
        }
    }

    console.error("No matching iframe found. Could not find embedded document link.");
    process.exit(2);
})().catch(err => {
        console.error(err.message || err);
        process.exit(1);
    });
