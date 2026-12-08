// Generated evidence is built from the same public HTML deployed by Astro.
// Run npm run build before serving the functions locally.
import { knowledge as publicKnowledge, knowledgeDigest } from './knowledge.generated.mjs';
import { notes } from './knowledge-notes.mjs';
export const knowledge = [...publicKnowledge, ...notes];
export { knowledgeDigest };
