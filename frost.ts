import { chromium } from "playwright";

const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
//need await because the next line must not run until the page has loaded. await here is about waiting, not about getting a value.
await page.goto("http://127.0.0.1:3000"); // called for the effect. no point in keeping it.

// (method) Page.content(): Promise<string>
// Gets the full HTML contents of the page, including the doctype.

const html = await page.content(); // called for the value, so keep it
console.log(html);
await context.close();
await browser.close();
/* 

browser    the running Chromium
context    one profile inside it
page       one tab inside that profile

*/
