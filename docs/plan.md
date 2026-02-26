# Personal Finance Tracker — Implementation Plan

## Context

Build a greenfield **Personal Finance Tracker** web app in the empty `pesila-finance` repository. The app lets users import bank CSV exports, auto-categorize transactions via user-defined rules, and visualize spending over time with interactive charts.

**Architecture**: Client-side only React SPA. All data stored in IndexedDB via Dexie.js. No backend server. Generic CSV column mapper (no bank-specific presets).

---

## Tech Stack

| Library | Purpose |
|---|---|
| **Vite + React 18 + TypeScript** | Framework & build tool |
| **Tailwind CSS + shadcn/ui** | Styling & component library |
| **Recharts** | Interactive charts (line, bar, pie, area) |
| **PapaParse** | CSV parsing |
| **Dexie.js + dexie-react-hooks** | IndexedDB wrapper with reactive `useLiveQuery` |
| **Zustand** | UI state (filters, wizard step, theme) |
| **React Router v6** | Client-side routing |
| **@tanstack/react-table** | Transaction data table (sort, filter, paginate, select) |
| **date-fns** | Date utilities |
| **react-dropzone** | Drag & drop file upload |
| **lucide-react** | Icons |
| **uuid** | ID generation |
| **clsx + tailwind-merge** | Conditional class names (shadcn/ui `cn()`) |
| **class-variance-authority** | Component variants (shadcn/ui) |

---

## Directory Structure

```
pesila-finance/
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── components.json                        # shadcn/ui config
├── .eslintrc.cjs
├── .prettierrc
├── .gitignore
│
└── src/
    ├── main.tsx                           # Entry point, DB seed on first load
    ├── App.tsx                            # Router + Layout
    ├── index.css                          # Tailwind imports + CSS variables
    ├── vite-env.d.ts
    │
    ├── db/
    │   ├── index.ts                       # Dexie DB class, schema, indexes
    │   ├── seed.ts                        # Default categories (16 categories)
    │   └── backup.ts                      # Export/import entire DB as JSON
    │
    ├── types/
    │   ├── index.ts                       # Re-exports
    │   ├── enums.ts                       # TransactionType, RuleMatchType, RuleField
    │   ├── transaction.ts                 # Transaction, SplitPart interfaces
    │   ├── category.ts                    # Category interface
    │   ├── rule.ts                        # CategorizationRule interface
    │   ├── account.ts                     # Account interface
    │   └── import-profile.ts              # ImportProfile, ColumnMapping interfaces
    │
    ├── stores/
    │   ├── ui-store.ts                    # Zustand: sidebar, theme, global date range
    │   ├── import-store.ts                # Zustand: CSV import wizard state (5 steps)
    │   └── filter-store.ts                # Zustand: transaction list filters, sort, search
    │
    ├── hooks/
    │   ├── use-transactions.ts            # Dexie useLiveQuery with filters + pagination
    │   ├── use-categories.ts              # Category queries
    │   ├── use-rules.ts                   # Rule queries ordered by priority
    │   ├── use-accounts.ts                # Account queries
    │   ├── use-import-profiles.ts         # Import profile queries
    │   ├── use-dashboard-stats.ts         # Computed: totals, averages, top categories, vs-prev
    │   ├── use-chart-data.ts              # Transform transactions → chart datasets
    │   └── use-categorization.ts          # Apply rules engine to transactions
    │
    ├── services/
    │   ├── csv-parser.ts                  # PapaParse wrapper, date/amount normalization
    │   ├── categorization-engine.ts       # Rule matching: pattern, amount, priority
    │   ├── duplicate-detector.ts          # SHA-256 hash dedup for imports
    │   ├── transaction-service.ts         # Transaction CRUD against Dexie
    │   ├── category-service.ts            # Category CRUD
    │   ├── rule-service.ts                # Rule CRUD
    │   ├── account-service.ts             # Account CRUD
    │   ├── import-profile-service.ts      # Import profile CRUD
    │   └── export-service.ts              # Export to JSON/CSV
    │
    ├── lib/
    │   ├── utils.ts                       # cn(), formatCurrency(), formatDate()
    │   ├── constants.ts                   # Default categories, colors
    │   └── date-utils.ts                  # Period grouping, range generation (date-fns)
    │
    ├── components/
    │   ├── ui/                            # shadcn/ui (auto-generated via CLI)
    │   │
    │   ├── layout/
    │   │   ├── app-layout.tsx             # Sidebar + content + header
    │   │   ├── sidebar.tsx                # Nav links with icons
    │   │   ├── header.tsx                 # Top bar
    │   │   └── mobile-nav.tsx             # Responsive hamburger nav
    │   │
    │   ├── transactions/
    │   │   ├── transaction-table.tsx       # TanStack Table integration
    │   │   ├── transaction-columns.tsx     # Column definitions
    │   │   ├── transaction-row-actions.tsx # Per-row dropdown: edit, categorize, delete
    │   │   ├── transaction-filters.tsx     # Search, date range, category, amount, type
    │   │   ├── transaction-detail-sheet.tsx # Side panel for full details
    │   │   ├── transaction-form.tsx        # Create/edit dialog
    │   │   ├── bulk-actions-bar.tsx        # Floating bar for bulk categorize/delete
    │   │   └── category-quick-select.tsx   # Command palette for fast category assign
    │   │
    │   ├── import/
    │   │   ├── csv-upload-zone.tsx         # Drag & drop + browse
    │   │   ├── import-wizard.tsx           # 5-step wizard container
    │   │   ├── column-mapper.tsx           # Map CSV columns → transaction fields
    │   │   ├── import-preview-table.tsx    # Preview parsed transactions
    │   │   ├── date-format-selector.tsx    # Pick date format with live preview
    │   │   ├── import-profile-selector.tsx # Select/save import profile
    │   │   ├── duplicate-review.tsx        # Review flagged duplicates
    │   │   └── import-summary.tsx          # Post-import results
    │   │
    │   ├── categories/
    │   │   ├── category-list.tsx           # Grid of category cards
    │   │   ├── category-form.tsx           # Create/edit dialog
    │   │   ├── category-icon-picker.tsx    # Icon selection grid
    │   │   ├── category-color-picker.tsx   # Color selection
    │   │   └── category-badge.tsx          # Colored badge component
    │   │
    │   ├── rules/
    │   │   ├── rule-list.tsx              # Ordered rule table
    │   │   ├── rule-form.tsx              # Create/edit rule dialog
    │   │   ├── rule-tester.tsx            # Test rule against transactions
    │   │   └── rule-priority-manager.tsx  # Reorder rules
    │   │
    │   ├── charts/
    │   │   ├── spending-over-time-chart.tsx    # ComposedChart: bars + net line
    │   │   ├── category-pie-chart.tsx          # Donut chart
    │   │   ├── category-trend-chart.tsx        # Stacked area/bar
    │   │   ├── income-vs-expense-chart.tsx     # Dual bar + net line
    │   │   ├── chart-date-range-picker.tsx     # Quick presets + custom range
    │   │   ├── chart-granularity-toggle.tsx    # Weekly / Monthly
    │   │   └── chart-tooltip.tsx               # Custom tooltip
    │   │
    │   └── dashboard/
    │       ├── stats-card.tsx             # Single metric with % change
    │       ├── stats-grid.tsx             # Grid of 4 stats cards
    │       ├── recent-transactions.tsx    # Last 10 transactions
    │       └── top-categories-list.tsx    # Top 5 spending categories
    │
    └── pages/
        ├── dashboard-page.tsx             # Stats + charts overview
        ├── transactions-page.tsx          # Table + filters + add/import
        ├── import-page.tsx                # CSV import wizard
        ├── categories-page.tsx            # Categories tab + Rules tab
        ├── settings-page.tsx              # Export, profiles, theme
        └── not-found-page.tsx
```

---

## Data Models

### Transaction
```typescript
interface Transaction {
  id: string                   // UUID
  date: Date
  description: string          // raw bank description
  merchant: string             // cleaned merchant name
  amount: number               // positive=income, negative=expense
  type: TransactionType        // INCOME | EXPENSE | TRANSFER
  categoryId: string | null
  accountId: string | null
  notes: string
  tags: string[]
  importId: string | null      // batch link
  importHash: string           // SHA-256 for dedup
  isManual: boolean
  splitParts: SplitPart[]      // for split transactions
  createdAt: Date
  updatedAt: Date
}
```

### Category
```typescript
interface Category {
  id: string; name: string; icon: string; color: string;
  parentId: string | null; isDefault: boolean; sortOrder: number;
  createdAt: Date;
}
```

### CategorizationRule
```typescript
interface CategorizationRule {
  id: string; name: string;
  field: RuleField;            // DESCRIPTION | MERCHANT
  matchType: RuleMatchType;    // CONTAINS | STARTS_WITH | ENDS_WITH | EXACT | REGEX
  pattern: string;
  categoryId: string;
  amountMin: number | null; amountMax: number | null;
  priority: number;            // lower = higher priority
  isEnabled: boolean; matchCount: number;
  createdAt: Date; updatedAt: Date;
}
```

### ImportProfile
```typescript
interface ImportProfile {
  id: string; name: string; institution: string;
  columnMapping: ColumnMapping; dateFormat: string;
  delimiter: string; skipRows: number;
  amountStyle: 'single' | 'dual'; debitIsNegative: boolean;
  createdAt: Date; updatedAt: Date;
}
interface ColumnMapping {
  date: number | null; description: number | null;
  amount: number | null; debit: number | null; credit: number | null;
  category: number | null; merchant: number | null; notes: number | null;
}
```

### Dexie Schema
```typescript
// db/index.ts
this.version(1).stores({
  transactions: 'id, date, categoryId, accountId, type, importHash, importId, [date+type], [categoryId+date]',
  categories: 'id, name, parentId, sortOrder',
  rules: 'id, categoryId, priority, isEnabled',
  accounts: 'id, name, importProfileId',
  importProfiles: 'id, name, institution',
})
```

---

## Key Feature Details

### CSV Import (5-step wizard in `import-store.ts`)
1. **Upload** — Drag & drop CSV via react-dropzone → PapaParse reads file → raw rows + auto-detected headers stored in Zustand
2. **Configure** — Delimiter, header skip rows, preview raw grid
3. **Map Columns** — Dropdowns mapping CSV column indices → transaction fields, with live preview of first 3 rows per mapped column
4. **Preview** — Show parsed transactions in table, duplicates highlighted in amber (via `duplicate-detector.ts`), checkboxes to include/exclude
5. **Import** — Confirm → bulk insert into Dexie → auto-categorize → show summary

**`csv-parser.ts`** handles:
- Currency symbols ($, EUR, GBP, etc.) stripped
- `(100.00)` → -100 (parentheses as negative)
- Thousands separators: both `1,234.56` and `1.234,56`
- Split debit/credit columns
- date-fns `parse()` with user-selected format

**`duplicate-detector.ts`**: SHA-256 via Web Crypto API of `date|description|amount`. Query existing `importHash` values before inserting.

### Categorization Engine (`categorization-engine.ts`)
- Rules loaded sorted by priority ascending (lower = higher)
- For each transaction: iterate rules, check amount range, then match field:
  - CONTAINS: `field.toLowerCase().includes(pattern.toLowerCase())`
  - STARTS_WITH/ENDS_WITH: analogous
  - EXACT: strict equality (case-insensitive)
  - REGEX: `new RegExp(pattern, 'i').test(field)`
- `applyRulesToUncategorized()`: batch query + update + increment `matchCount`
- Auto-runs after CSV import

### Charts (all Recharts with `<ResponsiveContainer>`)
- **Spending over time**: `<ComposedChart>` — `<Bar>` for expenses + `<Line>` for net trend
- **Category breakdown**: `<PieChart>` donut — center shows total, click slice → drill down to transactions
- **Category trends**: Stacked `<AreaChart>` — top N categories + "Other"
- **Income vs expenses**: Dual `<BarChart>` + net savings `<Line>` overlay
- **Controls**: Date range picker (This Month, Last 3/6 Months, This Year, All Time, Custom), granularity (Weekly/Monthly)
- **Drill-down**: Click chart elements → navigate to `/transactions` with filters pre-applied via `filter-store`

### Dashboard Stats (`use-dashboard-stats.ts`)
- Total income, total expenses, net savings, savings rate (%)
- % change vs previous equivalent period
- Top 5 spending categories
- Last 10 transactions

### 16 Default Categories (seeded on first run)
Food & Dining, Groceries, Transportation, Housing & Rent, Utilities, Entertainment, Shopping, Health & Medical, Income, Transfer, Subscriptions, Travel, Education, Personal Care, Gifts & Donations, Uncategorized

---

## Build Phases

### Phase 1: Project Scaffold + Data Layer + UI Shell
**Create:**
- Vite + React + TS project scaffold (`npm create vite@latest`)
- Install all dependencies
- Tailwind CSS + shadcn/ui init + base components (button, card, badge, tabs, separator, skeleton, toast, scroll-area, switch)
- `src/types/*` — all interfaces and enums
- `src/db/index.ts` — Dexie DB class with schema
- `src/db/seed.ts` — default categories
- `src/lib/utils.ts`, `src/lib/constants.ts`
- `src/stores/ui-store.ts` — sidebar, theme
- `src/components/layout/*` — app-layout, sidebar, header, mobile-nav
- `src/pages/*` — all page stubs (placeholder content)
- `src/App.tsx` — router setup
- `src/main.tsx` — entry with DB seed

**Deliverable**: Running app at `localhost:5173`, sidebar nav works, all pages load, DB seeded with 16 categories, dark/light theme toggle.

---

### Phase 2: CSV Import + Transaction List
**Create:**
- `src/services/csv-parser.ts` — PapaParse wrapper + normalization
- `src/services/duplicate-detector.ts` — hash generation + dedup
- `src/services/transaction-service.ts` — CRUD
- `src/services/account-service.ts` — CRUD
- `src/services/import-profile-service.ts` — CRUD
- `src/stores/import-store.ts` — wizard state
- `src/stores/filter-store.ts` — transaction filters
- `src/hooks/use-transactions.ts` — Dexie queries with filters
- `src/hooks/use-accounts.ts`, `src/hooks/use-import-profiles.ts`
- `src/components/import/*` — all 8 import wizard components
- `src/components/transactions/*` — table, columns, filters, row-actions, detail-sheet, form
- Additional shadcn/ui: dialog, select, input, label, dropdown-menu, table, popover, progress, checkbox, radio-group, alert-dialog, sheet

**Update:** `import-page.tsx`, `transactions-page.tsx`

**Deliverable**: Full CSV import flow (upload → map → preview → deduplicate → import). Transaction table with sort, filter, search, pagination. Manual transaction entry. Detail side panel.

---

### Phase 3: Categorization System
**Create:**
- `src/services/categorization-engine.ts` — rule matching logic
- `src/services/rule-service.ts` — CRUD
- `src/services/category-service.ts` — CRUD
- `src/hooks/use-categories.ts`, `src/hooks/use-rules.ts`, `src/hooks/use-categorization.ts`
- `src/components/categories/*` — list, form, icon-picker, color-picker, badge
- `src/components/rules/*` — list, form, tester, priority-manager
- `src/components/transactions/category-quick-select.tsx` — command palette
- `src/components/transactions/bulk-actions-bar.tsx` — bulk ops
- Additional shadcn/ui: command

**Update:** `categories-page.tsx`, import flow (auto-categorize after import)

**Deliverable**: Full category + rule management. Auto-categorization on import and on demand. Quick-select and bulk operations on transaction table.

---

### Phase 4: Charts & Dashboard
**Create:**
- `src/lib/date-utils.ts` — period grouping with date-fns
- `src/hooks/use-chart-data.ts` — time-series, category breakdown, trends
- `src/hooks/use-dashboard-stats.ts` — totals, comparisons
- `src/components/charts/*` — all 7 chart components
- `src/components/dashboard/*` — stats-card, stats-grid, recent-transactions, top-categories
- Additional shadcn/ui: tooltip

**Update:** `dashboard-page.tsx`

**Deliverable**: Interactive dashboard with 4 chart types, responsive, drill-down, date/granularity controls.

---

### Phase 5: Polish & Settings
**Create:**
- `src/db/backup.ts` — full DB export/import JSON
- `src/services/export-service.ts` — CSV export
- Loading skeletons for all pages
- Empty states ("No transactions yet — import your first CSV")
- Error toasts for all operations

**Update:** `settings-page.tsx` (export/import data, manage import profiles, theme toggle), responsive mobile pass, lazy-load charts

**Deliverable**: Production-ready app with data portability, polished UX, mobile support.

---

## Verification Plan

1. **Phase 1**: `npm run dev` → app loads, navigate all pages via sidebar, open DevTools → Application → IndexedDB → verify `pesila-finance` DB has 16 categories
2. **Phase 2**: Create test CSV with varied date formats, currency amounts, `(negative)` values, and duplicate rows. Walk through all 5 import steps. Verify transactions in table with correct sorting, filtering, pagination
3. **Phase 3**: Create categorization rules with different match types. Run "Apply Rules" on uncategorized transactions. Use quick-select to manually categorize. Test bulk categorize/delete
4. **Phase 4**: Verify all 4 charts render with imported data. Change date ranges and granularity. Hover for tooltips. Click chart elements to drill down to filtered transaction list
5. **Phase 5**: Export DB as JSON. Clear browser data. Import JSON backup. Verify all data restored. Test CSV export. Resize browser to mobile widths and verify responsive layouts
