import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

/* import { readFile } from "node:fs/promises" means "give me the readFile function from that module."

What fs is. File System. Node's built-in module for touching files on disk: reading, writing, listing folders, deleting. It's the thing a browser doesn't have, which is why this can only run in Node.

What node: means. It's built into Node, not something you installed. Without the prefix, Node would also look in node_modules for a package called fs. The prefix says "the real one, don't look elsewhere."
*/

// createServer returns an object, not a function. The arrow function is handed to it and stored.
// Node runs it once per request, forever. Nothing inside it runs at startup.
const server = createServer(async (req, res) => {
  // req is what the browser asked for. This server never reads it, so every URL returns the same page.
  // the read happens per request now, not at startup, so editing basic.html only needs a refresh.
  // the path is relative to the folder I run node from, not the folder this file lives in.
  // readFile returns a promise, never the bytes. await unwraps it, and await needs async above.
  const file = await readFile("test/fixtures/basic.html");
  // the read goes before writeHead. Once the head is sent I have committed to a 200 and cannot take it back,
  // so a failed read after it would leave the browser hanging on a status code with no body.
  // writeHead tells the browser two facts before the content arrives. It worked, and what is coming is HTML.
  res.writeHead(200, { "Content-Type": "text/html" });
  // write sends these bytes to the browser now. The response stays open for more.
  res.write(file);
  // end tells the browser no more bytes are coming, and closes the response.
  // end does not send the body. write already did.
  res.end();
});

// let, not const, because the error handler below increments it.
let port = 3000;

// same callback pattern as listen's third argument, just written as a named event.
// listen fires "listening" on success and "error" on failure.
server.on("error", (err) => {
  // only EADDRINUSE gets a retry. Retrying on every error would climb through 60000 ports.
  if (err.code !== "EADDRINUSE") throw err;
  port++;
  // no third argument here. The callback from the first listen call is still waiting on "listening"
  // and fires when this attempt succeeds. Passing it again would log twice.
  server.listen(port, "127.0.0.1");
});

// listen is what makes the server reachable. createServer only built the object.
// 3000 is the port: the number that tells the OS which program the incoming bytes belong to.
// Ports are exclusive, one program each, so if something already holds 3000 the handler above bumps it.
// 127.0.0.1 is the loopback address. It means "this machine" on every machine, and traffic sent there
// never leaves the computer. Leaving the host out binds to every network interface instead.
// listen is async, so the callback runs later, once the server is actually listening.
// server.address() is null until then, which is why the port is read inside the callback.
server.listen(port, "127.0.0.1", () => {
  console.log(`http://127.0.0.1:${server.address().port}`);
});
