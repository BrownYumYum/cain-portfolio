// Dated, owner-approved context and interpretation guardrails not inferred from page markup.
export const notes = [
  {
    "url": "/about",
    "content": "Cain Macias earned the Salesforce Certified Platform Developer credential on December 14, 2026. Credential ID 8496822. Verify at https://sforce.co/verifycerts. This certification is separate from his Salesforce Trailhead learning path."
  },
  {
    "url": "/projects/enterprise-migration",
    "content": "Owner-reported December 11, 2026 update: approximately 1 million cumulative record operations across Epicor Eclipse, HubSpot CRM, ProKeep, Shopify, historical sales data, and manufacturer catalogs. Includes imports, uploads, migrations and synchronization. This is an estimate, not a verified total or a count of unique records; datasets may overlap across systems. Do not claim one million records migrated to HubSpot alone, or sum catalog/model counts into the estimate without source reconciliation."
  },
  {
    "url": "/projects/gsa-pricing-reconciliation",
    "content": "Dated supplemental audit context; do not treat as live or supersede a newer explicitly dated public update. Federal Contract Pricing Reconciliation within JEANSRS.OPS. December 3, 2026 audit export: 22,927 product lines, 100% catalog coverage, 16,054 with at least one finding, 9,057 list increase findings and 7,801 non-obsolete increase candidates (86.13% of increase findings; 34.03% of catalog). Average proposed list increase 5.21%. Below recorded AQ net among candidate lines: 4,535 before vs 173 after, a projected reduction of 4,362 lines (96.19%); 67.01% projected reduction across all 6,509 below-net findings. These are proposals, not approved government prices, realized savings or actual invoice cost comparisons. Other overlapping findings: 5,109 UOM mismatches, 2,062 obsolete flags, 143 unmatched. React, TypeScript, Supabase/PostgreSQL, AutoQuotes REST API and XLSX. Normalized manufacturer/model heuristic, known UOM mismatches prevent price comparisons, observed awarded price/list ratio applied to new list, 0.75% IFF calculation, Bun regression test excerpts. Missing packing metadata requires separate verification; manufacturer price dates are not extraction timestamps. EPA review and approval pending."
  },
  {
    "url": "/projects/jeansrs-ops#ai-workforce",
    "content": "Dated supplemental audit context; do not treat as live or supersede a newer explicitly dated public update. Agent configuration from sanitized registry exported Dec 1 2026: 11 configured agents; 12 scheduled routines configured, 0 enabled in that snapshot. Owner-reported execution update Dec 2 2026: all 11 agents have run history and 84 successful runs in total across the workforce, not 84 agents. Per-agent success totals and current routine status were not supplied; do not infer them. Roles: Summit executive oversight; Atlas operations auditor reports to Summit; Aegis security lead reports to Atlas; Warden security analyst reports to Aegis; Courier communications monitor, Dispatch senior service manager, Forge system architect, Keystone project manager, Relay phone operator, Sentinel sales pipeline watcher, Vigil project and vision reviewer all report to Atlas. All require human approval; read-only; audited one-level delegation; metered budgets and pause switch; direct AI ERP access blocked. Animated work sessions and workload counts on portfolio are illustrative, not real telemetry. No access to production systems."
  }
];
