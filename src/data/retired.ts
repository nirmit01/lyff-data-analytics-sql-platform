/**
 * Library ids of questions that have been taken out of the app.
 *
 * These 42 were exercises we wrote ourselves, replaced by questions from
 * published interview lists. Seeding only ever adds or updates, so their rows
 * stay in the database on purpose: anyone who solved one keeps it in their
 * history. They are left out of daily sets, and out of every list for people
 * who never attempted them.
 */
export const RETIRED_CONTENT_IDS: string[] = [
  "rca-q-first-questions",
  "rca-q-tracking-bug",
  "rca-q-weekday-comparison",
  "rca-q-platform-table",
  "rca-q-funnel-table",
  "rca-q-revenue-drivers",
  "rca-q-average-outlier",
  "rca-q-timing-not-proof",
  "rca-q-mix-shift-conversion",
  "rca-q-margin-mix",
  "rca-q-email-opens",
  "rca-q-payment-success",
  "rca-q-return-rate",
  "rca-q-satisfaction-survey",
  "rca-q-acquisition-cost",
  "rca-q-search-no-results",
  "rca-q-dashboards-disagree",
  "rca-q-warehouse-bottleneck",
  "rca-q-test-win-no-lift",
  "rca-q-retention-mix-rate",
  "rca-q-two-changes",
  "rca-q-order-growth-fraud",
  "rca-q-default-rate-denominator",
  "ba-q-open-closed-questions",
  "ba-q-requirement-levels",
  "ba-q-split-story",
  "ba-q-raci",
  "ba-q-write-login-requirements",
  "ba-q-regulatory-deadline",
  "ba-q-cycle-lead-time",
  "ba-q-data-dictionary",
  "ba-q-manual-process-cost",
  "ba-q-state-model",
  "ba-q-data-mapping",
  "ba-q-loan-bottleneck",
  "ba-q-weighted-scoring",
  "ba-q-duplicate-customers",
  "ba-q-ready-and-done",
  "ba-q-boundary-tests",
  "ba-q-velocity-forecast",
  "ba-q-uat-go-no-go",
  "ba-q-back-to-spreadsheet",
];

/** The same questions as the practice bank knows them. */
export const RETIRED_QUESTION_IDS: string[] = RETIRED_CONTENT_IDS.map((id) => `dd-${id}`);
