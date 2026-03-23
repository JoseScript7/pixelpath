// VISIONA — CORS Proxy for Replicate API
// Replicate API blocks direct browser calls (CORS).
// This proxy forwards calls from localhost:3333 → api.replicate.com
//
// Usage: node cors-proxy.js
// Required before starting the Expo app.

const http = require('http');
const https = require('https');
const url = require('url');

const PORT = 3333;

const server = http.createServer((req, res) => {
  // CORS headers for every response
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS, PATCH');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  res.setHeader('Access-Control-Max-Age', '86400');

  // Preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // /replicate/* → api.replicate.com/v1/*
  if (req.url.startsWith('/replicate/')) {
    const targetPath = '/v1/' + req.url.replace('/replicate/', '');
    proxy(req, res, 'api.replicate.com', targetPath);
    return;
  }

  // /fal/* → queue.fal.run/*
  if (req.url.startsWith('/fal/')) {
    const targetPath = '/' + req.url.replace('/fal/', '');
    proxy(req, res, 'queue.fal.run', targetPath);
    return;
  }

  // Health check
  if (req.url === '/' || req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', proxy: 'VISIONA CORS Proxy', port: PORT }));
    return;
  }

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Route not found. Use /replicate/* or /fal/*' }));
});

function proxy(req, res, hostname, path) {
  let body = '';
  req.on('data', (chunk) => { body += chunk; });
  req.on('end', () => {
    const headers = {
      'Content-Type': req.headers['content-type'] || 'application/json',
      'Accept': 'application/json',
    };

    // Forward auth header
    if (req.headers.authorization) {
      headers['Authorization'] = req.headers.authorization;
    }

    if (body) {
      headers['Content-Length'] = Buffer.byteLength(body);
    }

    const options = {
      hostname,
      port: 443,
      path,
      method: req.method,
      headers,
    };

    console.log(`[Proxy] ${req.method} → https://${hostname}${path}`);

    const proxyReq = https.request(options, (proxyRes) => {
      // Copy response headers + add CORS
      const responseHeaders = { ...proxyRes.headers };
      responseHeaders['access-control-allow-origin'] = '*';
      responseHeaders['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
      responseHeaders['access-control-allow-headers'] = 'Content-Type, Authorization';

      res.writeHead(proxyRes.statusCode, responseHeaders);
      proxyRes.pipe(res);
    });

    proxyReq.on('error', (err) => {
      console.error(`[Proxy] Error:`, err.message);
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    });

    if (body) proxyReq.write(body);
    proxyReq.end();
  });
}

server.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║  🔗 VISIONA CORS Proxy                   ║');
  console.log(`║  Running on http://localhost:${PORT}         ║`);
  console.log('║                                          ║');
  console.log('║  /replicate/* → api.replicate.com/v1/*   ║');
  console.log('║  /fal/*       → queue.fal.run/*          ║');
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
});
