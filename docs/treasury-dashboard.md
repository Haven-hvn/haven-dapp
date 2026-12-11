# Token dashboard (`/dashboard/tokens`)

Read-only treasury balances page. It reads on-chain state with viem
public clients (`src/lib/dashboard/reads.ts`) against the env-provided
treasury address — no wallet connection, no wagmi/Reown/AppKit imports.
Numbers render via `formatTokenAmount` (truncation, never rounding;
4 fraction digits by default at 18 decimals, 2 for USDFC rows below).
Each row polls every 30s (`refetchInterval: 30_000`, refetch on window
focus, `staleTime: 25_000`); the header Refresh-all button invalidates
the `['dashboard']` query prefix. A value below a row's `alertBelow`
threshold renders amber (border + number + `⚠ low` chip). The treasury
address is env-provided only — never bake a real address into this repo
(spec §17.1).

## Rows

**Haven FIL wallet (mainnet)** — native FIL balance of the treasury
address on Filecoin mainnet (chain 314), read with `getBalance` and
shown in FIL. Alert threshold 1 FIL: below that the row goes amber.
Address line links to Filfox.

**Haven tFIL wallet (Calibration)** — native testFIL balance of the
treasury address on Filecoin Calibration (chain 314159), read with
`getBalance` and shown in tFIL. Alert threshold 5 tFIL. Address line
links to Filfox Calibration.

**Haven USDFC balance (mainnet)** — ERC-20 `balanceOf` of the USDFC
token (`0x80B9…F045`, spec §10.1) for the treasury address on Filecoin
mainnet, shown in USDFC at 2 decimal places (§17.4). Alert threshold
25 USDFC. Address line links to Filfox.

**Haven USDFC balance (Calibration)** — ERC-20 `balanceOf` of the
Calibration USDFC token (`0xb304…4cDf0`, spec §10.1) for the treasury
address on Filecoin Calibration, shown in USDFC at 2 decimal places.
Alert threshold 25 USDFC. Address line links to Filfox Calibration.

**Filecoin-Pay deposit (USDFC, mainnet)** — free USDFC in the treasury's
Filecoin Pay v1 account (`accounts(USDFC, treasury)`), shown as
`funds − lockupCurrent` clamped at zero, at 2 decimal places. Alert
threshold 2 USDFC. The link goes to the Filecoin Pay explorer, not an
address page.

**Warm-Storage operator approval (USDFC, mainnet)** — remaining
lockup headroom for the Warm-Storage operator (`operatorApprovals`
`lockupAllowance − lockupUsage`, clamped at zero) against the treasury's
Filecoin Pay account, shown in USDFC at 2 decimal places; the sub-line
shows Approved/Not approved and `max lockup:` formatted by
`formatDuration` (e.g. `7d 5h`). Alert threshold 5 USDFC. The link goes
to the Filecoin Pay explorer operator page for FWSS.

**Haven ETH wallet (gate auth gas)** — optional row, rendered only when
`NEXT_PUBLIC_HAVEN_ETHEREUM_ADDRESS` is set (§17.2 ruling; see
Environment): native ETH balance of that address on Ethereum mainnet
(chain 1) via `getBalance`, linked to Etherscan. Its `alertBelow` is
`0n` in code, so the low/amber state never triggers for this row.

## Environment variables

All variables are `NEXT_PUBLIC_*`, read at build time. Exactly five are
read by dashboard code (`page.tsx`, `networks.ts`):

| Variable | Required | Behavior |
|---|---|---|
| `NEXT_PUBLIC_HAVEN_TREASURY_ADDRESS` | Yes for rows | Unset → the page renders only the empty-state card (see below); no reads run. |
| `NEXT_PUBLIC_HAVEN_ETHEREUM_ADDRESS` | No | Set → ETH row above renders for this address. Unset → no ETH row. There is **no fallback** to the treasury address (§17.2 ruling). |
| `NEXT_PUBLIC_FILECOIN_RPC_URL_MAINNET` | No | Filecoin mainnet RPC override; default `https://api.node.glif.io/rpc/v1`. |
| `NEXT_PUBLIC_FILECOIN_RPC_URL_CALIBRATION` | No | Filecoin Calibration RPC override; default `https://api.calibration.node.glif.io/rpc/v1`. |
| `NEXT_PUBLIC_ETHEREUM_RPC_URL` | No | Ethereum mainnet RPC for the ETH row; default `https://cloudflare-eth.com`. |

## Empty and error behavior

- **Treasury unset:** `page.tsx` early-returns the `EmptyState` card
  ("Treasury address not configured — set
  `NEXT_PUBLIC_HAVEN_TREASURY_ADDRESS`") and no row queries run.
- **Loading:** the number area shows a skeleton bar (`Skeleton`, ~24px)
  with `aria-busy` on the row section; the truncated address
  (`0x1234…5678` form) and explorer link stay visible.
- **Error:** the number is replaced by `—` with a muted-red border and
  an `error` chip; the error message is in the chip's `title` attribute
  and mirrored in visually-hidden text for screen readers. Reads throw
  on revert and TanStack Query surfaces that as the row error state.

## Discoverability

The page is deliberately `noindex`: `src/app/dashboard/tokens/layout.tsx`
sets `robots: { index: false, googleBot: { index: false } }` (§17.3;
`page.tsx` is a client component, so metadata lives in the layout). The
page is not linked in navigation (§12.5) — reach it directly at
`/dashboard/tokens`.
