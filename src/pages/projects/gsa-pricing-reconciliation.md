---
layout: ../../layouts/ProjectLayout.astro
title: "Federal Contract Pricing Reconciliation"
description: "An enterprise catalog audit and pricing reconciliation case study covering 22,927 GSA product lines, deterministic validation, and projected financial impact."
category: "Data engineering · Federal contract pricing"
---

# Federal Contract Pricing Reconciliation

<p class="case-subtitle">Turning manufacturer pricing data and awarded federal contract records into reviewable, evidence-based pricing proposals.</p>

<div class="case-build-status">
  <span class="case-build-dot" aria-hidden="true"></span>
  <strong>Audit completed</strong>
  <span>·</span>
  <span>Proposed adjustments pending review and contracting approval</span>
</div>

## The business problem

Federal contract pricing must be maintained against approved commercial pricing while respecting awarded discounts, units of measure, and the Industrial Funding Fee (IFF). A large catalog makes it difficult to detect outdated prices, potential below-cost items and obsolete products manually.

I developed a pricing reconciliation workflow within [JEANSRS.OPS](/projects/jeansrs-ops) that compares GSA Federal Acquisition Service Catalog Platform (FCP) product records against the synchronized AutoQuotes manufacturer catalog. The result is a structured audit and reviewable proposal, not an automated change to awarded government prices.

## Measured audit results

The following aggregate counts were calculated from the December 3, 2026 catalog audit export. Counts describe product lines, not sales transactions or realized savings.

| Metric | Result |
| --- | ---: |
| Awarded product lines audited | 22,927 |
| Catalog coverage | 100% |
| Lines with at least one audit finding | 16,054 |
| List price increase findings | 9,057 |
| Non-obsolete increase candidates | 7,801 |
| Increase findings addressed by the proposal | 86.13% |
| Share of total catalog proposed for increases | 34.03% |
| Average proposed list price increase | 5.21% |

## Projected financial impact

<div class="case-proof-grid" aria-label="Projected below-cost pricing impact">
  <div class="case-proof"><strong>4,535</strong><span>Below recorded AQ net before proposal</span></div>
  <div class="case-proof"><strong>173</strong><span>Below recorded AQ net after proposal</span></div>
  <div class="case-proof"><strong>96.19%</strong><span>Projected reduction within increase candidates</span></div>
</div>

The proposed pricing would move 4,362 of 4,535 flagged below-net candidate lines to or above their recorded AQ net price. Across the entire audited catalog, that represents a projected 67.01% reduction (4,362 of 6,509 below-net findings). These are scenario calculations using catalog net prices, not verified invoice costs, profit earned, or realized savings. They depend on accurate price and packaging data and approval of the proposed changes.

## Engineering approach

1. Read the FCP product workbook and identify manufacturer, part number, commercial price, awarded government price and packaging fields.
2. Match against the manufacturer catalog using normalized manufacturer and model keys. Normalization is a heuristic; ambiguous identities require review.
3. Flag obsolete items, unmatched models, unit or pack discrepancies, below-net pricing and increased list prices.
4. Calculate candidate government prices using the observed awarded price-to-list ratio and apply the 0.75% IFF calculation. Known unit mismatches skip price comparisons.
5. Export audit findings and non-obsolete price increase candidates for review. Manufacturer documentation, price-basis verification and contracting approval remain separate human decisions.

## Selected implementation excerpts

These short excerpts are taken from the actual TypeScript audit rules in the enterprise application source. No customer data, commercial prices, credentials or internal infrastructure details are included.

### 1. Unit-of-measure exception gate

When a known unit or pack mismatch exists, the audit records the exception and does not compute an unreliable price comparison.

```typescript
  // Prices in different units aren't comparable: report the mismatch and skip price findings until the unit is confirmed.
  if (uomMismatch({ uom: item.uom ?? "", perPack: item.perPack ?? 0 }, aq)) {
    flags.push("uom_mismatch");
    return { flags, loss: 0, proposedGov: null, proposedFee: null };
  }
```

<small>Source: `src/domain/gsa-audit.ts` · excerpt from `auditLine`.</small>

Missing packing metadata is not treated as a mismatch by the current implementation. It must therefore be verified separately before an affected proposal is approved.

### 2. Discount-preserving price proposal

The calculation applies the observed awarded government-to-commercial price ratio to the updated list price and computes the fee-inclusive candidate.

```typescript
  let proposedGov: number | null = null;
  if (item.list > 0 && item.govNoFee > 0 && aq.list > item.list + 0.005) {
    flags.push("list_increase");
    proposedGov = r2(aq.list * (item.govNoFee / item.list));
  }
  if (!flags.length) flags.push("ok");
  return { flags, loss, proposedGov, proposedFee: proposedGov === null ? null : r2(proposedGov / IFF) };
```

<small>Source: `src/domain/gsa-audit.ts` · excerpt from `auditLine`. The module defines `IFF = 0.9925`; `r2` rounds to cents. This is a proposal calculation, not a determination of contractual entitlement.</small>

### 3. Regression test for the fee calculation

The source includes an automated test using synthetic prices to verify that the calculation preserves the observed discount and applies the fee correctly.

```typescript
  it("keeps the awarded discount when list price rises, with the 0.75% fee", () => {
    const r = auditLine({ govNoFee: 44, list: 100 }, aq({ list: 200, net: 10 }));
    expect(r.proposedGov).toBe(88);
    expect(r.proposedFee).toBe(88.66);
  });
```

<small>Source: `src/domain/gsa-audit.test.ts` · existing Bun test excerpt; test inputs are synthetic. The portfolio does not claim a new test execution.</small>

## Additional exception detection

| Audit finding | Product lines |
| --- | ---: |
| Below recorded AutoQuotes net | 6,509 |
| Unit-of-measure mismatch | 5,109 |
| Potentially obsolete | 2,062 |
| Unmatched against AutoQuotes | 143 |

Findings overlap; the counts cannot be added to estimate unique affected products. Obsolete status and missing matches require confirmation before removal. Manufacturer list-price effective dates are distinct from API retrieval timestamps, which were not recorded in the audit workbook.

## Technology stack

<div class="case-stack-grid">
  <div><span>APPLICATION</span><strong>React · TypeScript</strong></div>
  <div><span>DATA LAYER</span><strong>Supabase · PostgreSQL</strong></div>
  <div><span>INTEGRATION</span><strong>AutoQuotes REST API · Catalog sync</strong></div>
  <div><span>VALIDATION & EXPORT</span><strong>Deterministic rules · Bun tests · XLSX</strong></div>
</div>

## Outcome and current status

The workflow converted a catalog-wide pricing investigation into a repeatable reconciliation and exception-review process. A proposal covering 7,801 product lines has been prepared for review; manufacturer evidence, approval and effective dates remain subject to the formal EPA process.

<p class="case-privacy-note">Portfolio note: Only aggregate audit statistics and short, data-free rule/test excerpts are shown. No raw contract file, contract identifier, individual business prices, customer information or credentials are published. Financial improvement is projected, not realized.</p>
