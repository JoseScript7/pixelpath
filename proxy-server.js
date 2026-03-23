// PixelPath 2026 — Local API Proxy Server with Retry Logic
// Routes browser requests to HuggingFace + Fal.ai, bypassing CORS.
// HuggingFace models return 503/410 when cold — this proxy retries automatically.
// Run: node proxy-server.js

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');

// Load .env
const envPath = path.join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach((line) => {
  const [key, ...val] = line.split('=');
  if (key && val.length) env[key.trim()] = val.join('=').trim();
});

const HF_TOKEN = env.EXPO_PUBLIC_HF_TOKEN || '';
const FAL_KEY = env.EXPO_PUBLIC_FAL_KEY || '';
const PORT = 3333;
const MAX_HF_RETRIES = 5;
const HF_RETRY_DELAY_MS = 3000;

function makeRequest(targetUrl, method, headers, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(targetUrl);
    const options = {
      hostname: url.hostname,
      port: url.port || 443,
      path: url.pathname + url.search,
      method: method,
      headers: { ...headers, host: url.hostname },
    };
    delete options.headers['origin'];
    delete options.headers['referer'];

    const proxyReq = https.request(options, (proxyRes) => {
      let data = [];
      proxyRes.on('data', (chunk) => data.push(chunk));
      proxyRes.on('end', () => {
        const buffer = Buffer.concat(data);
        resolve({
          statusCode: proxyRes.statusCode,
          headers: proxyRes.headers,
          body: buffer,
        });
      });
    });
    proxyReq.on('error', reject);
    if (body) proxyReq.write(body);
    proxyReq.end();
  });
}

async function makeRequestWithRetry(targetUrl, method, headers, body, maxRetries = MAX_HF_RETRIES) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await makeRequest(targetUrl, method, headers, body);

      // HuggingFace returns 503 (model loading) or 410 (gone/loading)
      if ((result.statusCode === 503 || result.statusCode === 410) && attempt < maxRetries) {
        const bodyStr = result.body.toString();
        console.log(`[Proxy] HF returned ${result.statusCode} (attempt ${attempt}/${maxRetries}). Model loading. Retrying in ${HF_RETRY_DELAY_MS}ms...`);
        console.log(`[Proxy] HF response: ${bodyStr.substring(0, 200)}`);
        await new Promise(r => setTimeout(r, HF_RETRY_DELAY_MS));
        continue;
      }

      return result;
    } catch (error) {
      if (attempt < maxRetries) {
        console.log(`[Proxy] Request failed (attempt ${attempt}/${maxRetries}): ${error.message}. Retrying...`);
        await new Promise(r => setTimeout(r, HF_RETRY_DELAY_MS));
        continue;
      }
      throw error;
    }
  }
}

const server = http.createServer(async (req, res) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Target-URL, X-Api-Service',
    });
    res.end();
    return;
  }

  // Collect request body
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', async () => {
    const rawBody = Buffer.concat(chunks);
    const service = req.headers['x-api-service'] || '';
    const targetUrl = req.headers['x-target-url'] || '';

    const corsHeaders = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Target-URL, X-Api-Service',
    };

    try {
      if (req.url === '/api/hf/segmentation' || service === 'huggingface') {
        const hfUrl = targetUrl || 'https://api-inference.huggingface.co/models/facebook/detr-resnet-50';
        console.log(`[Proxy] → HuggingFace DETR (${rawBody.length} bytes) — will retry on 503/410`);

        const result = await makeRequestWithRetry(hfUrl, 'POST', {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': req.headers['content-type'] || 'application/octet-stream',
        }, rawBody);

        res.writeHead(result.statusCode, {
          'Content-Type': result.headers['content-type'] || 'application/json',
          ...corsHeaders,
        });
        res.end(result.body);

      } else if (req.url === '/api/hf/depth' || service === 'huggingface-depth') {
        const hfUrl = targetUrl || 'https://api-inference.huggingface.co/models/Intel/dpt-large';
        console.log(`[Proxy] → HuggingFace Depth (${rawBody.length} bytes)`);

        const result = await makeRequestWithRetry(hfUrl, 'POST', {
          'Authorization': `Bearer ${HF_TOKEN}`,
          'Content-Type': req.headers['content-type'] || 'application/octet-stream',
        }, rawBody);

        res.writeHead(result.statusCode, {
          'Content-Type': result.headers['content-type'] || 'application/json',
          ...corsHeaders,
        });
        res.end(result.body);

      } else if (req.url.startsWith('/api/fal') || service === 'fal') {
        const falUrl = targetUrl || 'https://queue.fal.run/fal-ai/fast-sdxl';
        console.log(`[Proxy] → Fal.ai (${rawBody.length} bytes) → ${falUrl}`);

        const result = await makeRequest(falUrl, 'POST', {
          'Authorization': `Key ${FAL_KEY}`,
          'Content-Type': 'application/json',
        }, rawBody);

        res.writeHead(result.statusCode, {
          'Content-Type': result.headers['content-type'] || 'application/json',
          ...corsHeaders,
        });
        res.end(result.body);

      } else if (req.url === '/api/health') {
        res.writeHead(200, { 'Content-Type': 'application/json', ...corsHeaders });
        res.end(JSON.stringify({
          status: 'ok',
          hf_token: HF_TOKEN ? 'set' : 'missing',
          fal_key: FAL_KEY ? 'set' : 'missing',
        }));

      } else {
        res.writeHead(404, { 'Content-Type': 'application/json', ...corsHeaders });
        res.end(JSON.stringify({ error: 'Use /api/hf/segmentation, /api/fal, or /api/health' }));
      }
    } catch (error) {
      console.error('[Proxy] Fatal error:', error.message);
      res.writeHead(502, { 'Content-Type': 'application/json', ...corsHeaders });
      res.end(JSON.stringify({ error: error.message }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n╔══════════════════════════════════════════╗`);
  console.log(`║  PixelPath API Proxy → port ${PORT}         ║`);
  console.log(`║  HF Token: ${HF_TOKEN ? '✓ Set' : '✗ Missing'}                   ║`);
  console.log(`║  Fal Key:  ${FAL_KEY ? '✓ Set' : '✗ Missing'}                   ║`);
  console.log(`║  HF Retries: ${MAX_HF_RETRIES} (delay: ${HF_RETRY_DELAY_MS}ms)       ║`);
  console.log(`╚══════════════════════════════════════════╝\n`);
});
