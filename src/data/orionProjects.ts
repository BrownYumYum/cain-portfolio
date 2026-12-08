// Only predefined project prompts are accepted from navigation links.
const topics = {
  "all": {
    "name": "the projects",
    "prompt": "Give me a quick tour of Cain's engineering projects. What problems do they solve?"
  },
  "orion-desktop": {
    "name": "ORION Desktop",
    "prompt": "Walk me through ORION Desktop — Starforge Edition. How does it manage local models and measure inference performance?"
  },
  "jeansrs-ops": {
    "name": "JEANSRS.OPS",
    "prompt": "Explain JEANSRS.OPS, its enterprise integrations and its human-supervised AI workforce."
  },
  "gsa-pricing-reconciliation": {
    "name": "federal contract pricing reconciliation",
    "prompt": "Explain Cain's GSA catalog pricing reconciliation project, the audit findings, the pricing rules, and which business outcomes are projected rather than realized."
  },
  "orion-portfolio-ai": {
    "name": "ORION Jr.",
    "prompt": "How were you built, ORION Jr.? Explain your architecture, access controls and Role Explorer, and how you differ from ORION Desktop."
  },
  "python-automation-engine": {
    "name": "Python automation",
    "prompt": "Explain Cain's Python automation and reconciliation project. What business problems does it solve?"
  },
  "enterprise-migration": {
    "name": "enterprise migration",
    "prompt": "How did Cain approach enterprise system migration, data mapping and validation?"
  },
  "b2b-ordering-platform": {
    "name": "B2B ordering",
    "prompt": "Walk me through Cain's B2B ordering platform, pricing, database, cloud infrastructure and ERP-connected workflows."
  },
  "home-nas": {
    "name": "home NAS infrastructure",
    "prompt": "Explain Cain’s home NAS project: the 11-container media stack, storage hardlinks, Intel Quick Sync, private networking and monitoring."
  },
  "django-mongodb-infrastructure": {
    "name": "Django and MongoDB",
    "prompt": "What does Cain's Django and MongoDB data platform do, and what engineering decisions are documented?"
  }
} as const;
export function orionProjectTopic(slug:string|null|undefined){
  if(!slug||!Object.prototype.hasOwnProperty.call(topics,slug))return undefined;
  return topics[slug as keyof typeof topics];
}
