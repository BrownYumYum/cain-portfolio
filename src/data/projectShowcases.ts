export const projectShowcases = [
  {
    "slug": "orion-desktop",
    "title": "ORION Desktop",
    "status": "v0.2.3 · Windows development preview",
    "metrics": [
      [
        "3",
        "Local models tested"
      ],
      [
        "0.48 s",
        "Observed warm Llama first visible text"
      ],
      [
        "37.9 tok/s",
        "Observed Gemma generation"
      ]
    ],
    "flow": [
      [
        "Desktop interface",
        "React · Model Hub · chat"
      ],
      [
        "Native backend",
        "Rust · Tauri"
      ],
      [
        "Inference engines",
        "Direct Ollama / optional OpenClaw"
      ],
      [
        "Local resources",
        "Model residency · NVIDIA telemetry"
      ]
    ],
    "work": "Native application development, engine separation, streaming, model management, measured performance diagnostics, and identity instructions.",
    "related": "orion-portfolio-ai"
  },
  {
    "slug": "jeansrs-ops",
    "title": "JEANSRS.OPS",
    "status": "Current build · tested workflows",
    "metrics": [
      [
        "11",
        "Agents with run history"
      ],
      [
        "84",
        "Successful runs · reported Dec 2"
      ],
      [
        "18",
        "Integration / automation routes"
      ]
    ],
    "flow": [
      [
        "Enterprise inputs",
        "ERP · catalog feeds"
      ],
      [
        "Control layer",
        "Normalize · reconcile"
      ],
      [
        "Decision gates",
        "Scoped AI tools · approvals"
      ],
      [
        "Operations",
        "Reviewable reports · exports"
      ]
    ],
    "work": "Catalog synchronization, integration services, exception review, and human-supervised AI workflows.",
    "related": "python-automation-engine"
  },
  {
    "slug": "gsa-pricing-reconciliation",
    "title": "Federal Contract Pricing Reconciliation",
    "status": "December 2026 audit · EPA proposal pending review",
    "metrics": [
      [
        "22,927",
        "Product lines audited"
      ],
      [
        "86.13%",
        "List increase findings addressed in proposal"
      ],
      [
        "96.19%",
        "Projected below-net reduction among increase candidates"
      ]
    ],
    "flow": [
      [
        "Awarded catalog",
        "FCP Product File"
      ],
      [
        "Manufacturer data",
        "AutoQuotes · synchronized catalog"
      ],
      [
        "Reconciliation",
        "Match · compare · flag"
      ],
      [
        "Reviewable proposal",
        "Excel · evidence · approval"
      ]
    ],
    "work": "Built the catalog reconciliation rules, exception detection, discount-preserving proposal calculations and export workflow. Verified aggregate results against the December 3 audit; projected improvements remain subject to approval.",
    "related": "jeansrs-ops"
  },
  {
    "slug": "orion-portfolio-ai",
    "title": "ORION Jr. — Portfolio Assistant",
    "status": "Web application · build-synced knowledge",
    "metrics": [
      [
        "500",
        "Maximum questions per code"
      ],
      [
        "90 days",
        "Maximum access horizon"
      ],
      [
        "24+",
        "Admin password minimum"
      ]
    ],
    "flow": [
      [
        "Visitor",
        "Personalized code entry"
      ],
      [
        "Server functions",
        "Verify session · reserve quota"
      ],
      [
        "AI Gateway",
        "Build-generated public evidence"
      ],
      [
        "Usage registry",
        "Aggregate counters · tokens"
      ]
    ],
    "work": "Build-time public knowledge generation, validation and fingerprinting; shared evidence for chat and Role Explorer; hashed visitor codes, signed sessions, quota controls and administrator usage reporting.",
    "related": "orion-desktop"
  },
  {
    "slug": "python-automation-engine",
    "title": "Python Automation & Reconciliation",
    "status": "Enterprise automation",
    "metrics": [
      [
        "239K+",
        "Indexed models · reported"
      ],
      [
        "15+ hrs",
        "Weekly savings · reported"
      ],
      [
        "52",
        "CSV mapping columns"
      ]
    ],
    "flow": [
      [
        "AutoQuotes",
        "Vendor catalog feeds"
      ],
      [
        "Python ETL",
        "Normalize · match"
      ],
      [
        "Reconciliation",
        "Compare · flag"
      ],
      [
        "Outputs",
        "CSV · audit alerts"
      ]
    ],
    "work": "Model normalization, vendor pricing comparisons, scheduled reporting, caching and ERP-compatible export generation.",
    "related": "django-mongodb-infrastructure"
  },
  {
    "slug": "enterprise-migration",
    "title": "Enterprise System Migration",
    "status": "ERP & data migration",
    "metrics": [
      [
        "~1M",
        "Record operations (estimate)"
      ],
      [
        "Audit",
        "Record reconciliation"
      ],
      [
        "Staging",
        "Cutover checks"
      ]
    ],
    "flow": [
      [
        "Legacy exports",
        "Source data"
      ],
      [
        "Transform",
        "Clean · map"
      ],
      [
        "Validate",
        "Compare records"
      ],
      [
        "Review",
        "Exceptions · readiness"
      ]
    ],
    "work": "Data transformation and reconciliation across Epicor Eclipse, HubSpot, ProKeep, Shopify, historical sales, and catalog data; approximately 1 million cumulative record operations estimated across projects, not unique records.",
    "related": "python-automation-engine"
  },
  {
    "slug": "b2b-ordering-platform",
    "title": "B2B Ordering & Fulfillment",
    "status": "Web applications",
    "metrics": [
      [
        "Django",
        "Application"
      ],
      [
        "Celery",
        "Background jobs"
      ],
      [
        "RDS",
        "Database"
      ]
    ],
    "flow": [
      [
        "Buyer",
        "Account · ordering"
      ],
      [
        "Django",
        "Contract pricing"
      ],
      [
        "Data layer",
        "PostgreSQL · Celery"
      ],
      [
        "Integration",
        "ERP · commerce"
      ]
    ],
    "work": "Account-specific pricing, ordering workflows, integration and cloud infrastructure.",
    "related": "django-mongodb-infrastructure"
  },
  {
    "slug": "django-mongodb-infrastructure",
    "title": "Django & MongoDB Data Platform",
    "status": "Data infrastructure",
    "metrics": [
      [
        "200K+",
        "Catalog items · reported"
      ],
      [
        "1,000",
        "Records per batch"
      ],
      [
        "52",
        "CSV mapping columns"
      ]
    ],
    "flow": [
      [
        "Vendor API",
        "Catalog records"
      ],
      [
        "Workers",
        "Validate · batch"
      ],
      [
        "MongoDB Atlas",
        "Indexed documents"
      ],
      [
        "Outputs",
        "Watchdog · ERP exports"
      ]
    ],
    "work": "Batch ingestion, document storage, scheduled synchronization and legacy export mapping. A complementary architecture view of the Python automation workflow.",
    "related": "python-automation-engine"
  }
];
