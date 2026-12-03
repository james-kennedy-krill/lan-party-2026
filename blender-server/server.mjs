import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, rename, rm, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const run = promisify(execFile);
const root = fileURLToPath(new URL('.', import.meta.url));
const three = resolve(process.env.THREE_ROOT ?? resolve(root, 'node_modules/three'));
const data = resolve(process.env.DATA_DIR ?? resolve(root, 'data'));
const blender = process.env.BLENDER_BIN ?? 'blender';
const jobs = new Map();
const retention = 60 * 60 * 1000;
let generating = false;

await mkdir(data, { recursive: true });
await run(blender, ['--version'], { timeout: 10_000 });

async function generate(id, spec) {
  const job = jobs.get(id);
  const staging = resolve(data, `${id}.partial.glb`);
  try {
    await run(blender, [
      '--background', '--factory-startup', '--python-exit-code', '1',
      '--python', resolve(root, 'generate.py'), '--', staging, JSON.stringify(spec),
    ], { timeout: 60_000, killSignal: 'SIGKILL', maxBuffer: 1024 * 1024 });
    await rename(staging, resolve(data, `${id}.glb`));
    Object.assign(job, { status: 'ready', modelUrl: `/models/${id}.glb` });
  } catch (error) {
    console.error(`Blender job ${id} failed`, error.stderr || error.message);
    await rm(staging, { force: true }).catch(console.error);
    Object.assign(job, { status: 'failed', error: 'Blender could not generate the model.' });
  } finally {
    job.expires = Date.now() + retention;
    generating = false;
  }
}

const modelName = /^[0-9a-f-]{36}\.glb$/;
async function removeExpiredModels() {
  for (const file of await readdir(data)) {
    if (!modelName.test(file.replace(/\.partial\.glb$/, '.glb'))) continue;
    const id = file.replace(/(?:\.partial)?\.glb$/, '');
    const path = resolve(data, file);
    if (!jobs.has(id) && Date.now() - (await stat(path)).mtimeMs > retention) {
      await rm(path, { force: true });
    }
  }
  for (const [id, job] of jobs) {
    if (job.expires > Date.now() || job.expires === undefined) continue;
    if (job.status === 'ready') await rm(resolve(data, `${id}.glb`), { force: true });
    jobs.delete(id);
  }
}
const cleanup = setInterval(() => {
  removeExpiredModels().catch(error => console.error('Model cleanup failed', error));
}, 60_000);
cleanup.unref();

function json(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function readSpec(request) {
  let size = 0;
  const chunks = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > 4096) throw new Error('Request body is too large.');
    chunks.push(chunk);
  }
  const spec = JSON.parse(Buffer.concat(chunks));
  if (!spec || !['lava-lamp', 'arcade-cabinet'].includes(spec.type) ||
      typeof spec.color !== 'string' || !/^#[a-f0-9]{6}$/i.test(spec.color) ||
      !Number.isFinite(spec.height) || spec.height < 0.5 || spec.height > 3) {
    throw new Error('Choose a supported prop, a hex color, and a height from 0.5 to 3 meters.');
  }
  return { type: spec.type, color: spec.color, height: spec.height };
}

async function sendFile(response, path) {
  const mime = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.glb': 'model/gltf-binary',
  };
  const info = await stat(path).catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!info?.isFile()) return json(response, 404, { error: 'File not found.' });
  response.writeHead(200, {
    'Content-Type': mime[extname(path)] ?? 'application/octet-stream',
    'Content-Length': info.size,
    'Cache-Control': 'no-store',
  });
  const stream = createReadStream(path);
  stream.on('error', () => response.destroy());
  response.on('close', () => stream.destroy());
  stream.pipe(response);
}

async function handle(request, response) {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (request.method === 'POST' && pathname === '/api/jobs') {
    if (request.headers['content-type']?.split(';')[0] !== 'application/json') {
      return json(response, 415, { error: 'Send application/json.' });
    }
    let spec;
    try {
      spec = await readSpec(request);
    } catch (error) {
      return json(response, 400, { error: error instanceof SyntaxError ? 'Invalid JSON.' : error.message });
    }
    if (generating || jobs.size >= 250) {
      response.setHeader('Retry-After', generating ? '3' : '60');
      return json(response, 429, { error: 'The Blender worker is busy. Try again shortly.' });
    }
    const id = randomUUID();
    generating = true;
    jobs.set(id, { id, status: 'running' });
    void generate(id, spec);
    return json(response, 202, { id, statusUrl: `/api/jobs/${id}` });
  }
  if (request.method === 'GET') {
    if (pathname === '/healthz') return json(response, 200, { status: 'ok' });
    if (pathname.startsWith('/api/jobs/')) {
      const job = jobs.get(pathname.slice('/api/jobs/'.length));
      return job ? json(response, 200, job) : json(response, 404, { error: 'Job not found.' });
    }
    const model = pathname.slice('/models/'.length);
    if (pathname.startsWith('/models/') && modelName.test(model) &&
        jobs.get(model.slice(0, -4))?.status === 'ready') {
      return sendFile(response, resolve(data, model));
    }
    const files = { '/': 'index.html', '/app.js': 'app.js', '/style.css': 'style.css' };
    if (Object.hasOwn(files, pathname)) return sendFile(response, resolve(root, 'public', files[pathname]));
    if (pathname.startsWith('/vendor/three/')) {
      const file = resolve(three, pathname.slice('/vendor/three/'.length));
      if (file.startsWith(three + sep) && extname(file) === '.js') return sendFile(response, file);
    }
  }
  return json(response, 404, { error: 'Route not found.' });
}

const server = createServer({ requestTimeout: 15_000 }, (request, response) => {
  handle(request, response).catch(error => {
    console.error(error);
    if (response.headersSent) response.destroy();
    else json(response, 500, { error: 'Server error.' });
  });
});
server.listen(Number(process.env.PORT ?? 8080), process.env.HOST ?? '127.0.0.1', () => {
  console.log('Blender server listening at', server.address());
});
