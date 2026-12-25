import datasets from '../data/datasets.json' with { type: 'json' };
import evidence from '../data/evidence.json' with { type: 'json' };
import project from '../data/project.json' with { type: 'json' };

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'public, max-age=0, s-maxage=60'
};

export function researchResponse(method, rawUrl) {
  if (method !== 'GET' && method !== 'HEAD') {
    return { status: 405, headers: {...jsonHeaders, Allow: 'GET, HEAD'}, body: { error: 'Read-only endpoint' } };
  }
  const url = new URL(rawUrl, 'http://localhost');
  const resource = url.searchParams.get('resource') || 'all';
  const q = (url.searchParams.get('q') || '').trim().toLowerCase().slice(0, 150);
  const filter = items => items.filter(item => !q || Object.values(item).join(' ').toLowerCase().includes(q));
  const resources = {
    all: () => ({ project, datasets: filter(datasets), evidence: filter(evidence) }),
    datasets: () => ({ datasets: filter(datasets) }),
    evidence: () => ({ evidence: filter(evidence) }),
    project: () => ({ project }),
    health: () => ({ status: 'ok', version: project.version })
  };
  const body = Object.hasOwn(resources, resource) ? resources[resource]() : null;
  if (body === null) return { status: 404, headers: jsonHeaders, body: { error: 'Unknown resource' } };
  return { status: 200, headers: jsonHeaders, body };
}

export function researchHandler(req, res) {
  try {
    const {status, headers, body} = researchResponse(req.method, req.url || '/api/research');
    res.writeHead(status, headers);
    res.end(req.method === 'HEAD' ? '' : JSON.stringify(body));
  } catch {
    res.writeHead(400, jsonHeaders);
    res.end(JSON.stringify({ error: 'Invalid request' }));
  }
}
