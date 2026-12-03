# Security Audit

Date: 2026-12-03
Scope: production build of SAMURAI — The Last Ronin (`next build` + `next start`)
Auditor: automated and manual review during development

## Summary

| Area | Result |
| --- | --- |
| Dependency vulnerabilities (`npm audit --audit-level=high`) | 0 vulnerabilities |
| Secrets in repository | None required, none found |
| Dangerous HTML injection | None |
| `eval` / `new Function` in application code | None |
| Production source maps | Disabled |
| Security headers | Present on all routes |
| `X-Powered-By` | Removed |
| External network requests at runtime | None beyond the app origin |

## HTTP security headers

Defined in `next.config.ts` and applied to `/:path*`. Verified by the Playwright security test.

| Header | Value |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' ws: wss:; worker-src 'self' blob:; child-src 'self' blob:; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `X-Frame-Options` | `DENY` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `X-DNS-Prefetch-Control` | `off` |

Development builds additionally allow `'unsafe-eval'` and `blob:` scripts because Next.js hot reload requires them. Production builds do not.

### Residual CSP notes

- `'unsafe-inline'` is required for Next.js hydration/bootstrap scripts and inline styles. Removing it would require a nonce/hash pipeline and is out of scope for this static experience.
- `connect-src` includes `ws:`/`wss:` to keep development tooling functional. A deployment-specific policy could narrow this to `'self'` in production.
- `img-src` allows `data:` and `blob:` for canvas-generated textures and the OG image; no remote image hosts are allowed.

## Application hardening

- **No HTML injection.** No `dangerouslySetInnerHTML`, `innerHTML`, `eval` or `new Function` exists in `app/`, `components/` or `lib/`.
- **No untrusted input.** The site is static and has no forms, uploads, database, authentication or user-generated content.
- **Safe audio handling.** Web Audio is created only after a user gesture, wrapped in `try/catch`, and disposed on unmount.
- **Safe WebGL failures.** A context-loss listener and an error boundary switch to the static edition instead of surfacing stack traces. In production the boundary does not log component stacks.
- **Error messages.** User-facing copy is static; no server or exception detail is rendered.
- **No secrets.** The only environment variable is the public `NEXT_PUBLIC_SITE_URL`. `.env`, `.env.local` and variants are git-ignored; `.env.example` contains placeholders only.
- **Source maps.** `productionBrowserSourceMaps: false`.
- **SVG handling.** The Next.js image policy disables `dangerouslyAllowSVG` and applies `script-src 'none'` plus `sandbox` to image responses. The fallback SVGs are first-party and contain no scripts.
- **Dependencies.** `package-lock.json` is committed for reproducible installs.
- **Static export surface.** Only `/`, `/_not-found`, `/icon.svg`, `/robots.txt` and `/sitemap.xml` are produced; no API routes or server actions exist.

## Verification commands

```bash
npm audit --audit-level=high
npx playwright test -g "security headers"
grep -RInE "dangerouslySetInnerHTML|innerHTML|eval\(|new Function" app components lib
grep -RInE "(api[_-]?key|secret|password|token)" --include="*.ts" --include="*.tsx" app components lib
```

## Risks not covered by this audit

- No third-party penetration test, SAST platform, or DAST/ZAP scan was run.
- The site was not deployed to a CDN or reverse proxy during testing; TLS, DNS and platform-level headers depend on the hosting provider.
- Browsers other than Chromium were not exercised in the automated run.
- The `Strict-Transport-Security` header is only meaningful once served over HTTPS.
- WebGL shader compilation and GPU drivers are trusted browser surfaces outside the application's control.

## Recommendation before public launch

1. Deploy behind HTTPS and confirm the headers survive the platform (Vercel/Netlify respect `next.config.ts` headers; some static hosts need a `_headers` file).
2. Set `NEXT_PUBLIC_SITE_URL` so canonical URLs and absolute OG metadata resolve, and indexing is enabled intentionally.
3. Optionally tighten `connect-src` to `'self'` for the production deployment.
4. Re-run `npm audit` and the Playwright suite after dependency updates.
