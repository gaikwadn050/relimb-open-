// Vercel Node.js Function. Shared with the local dev server.
import { researchHandler } from '../server/research.js';

export default function handler(req, res) {
  researchHandler(req, res);
}
