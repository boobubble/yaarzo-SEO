# Yaarzo SEO Agent

Private, standalone workspace for Yaarzo's autonomous SEO research, content quality, publishing and performance operations.

## Status

The repository currently contains the SEO domain foundation and a starter dashboard shell. Research providers, AI drafting, persistence, authentication, Search Console, scheduled jobs and publishing are not connected yet.

## Safety boundaries

- This project is separate from the Yaarzo production application.
- Do not point it at Yaarzo's production Supabase project or mutate its schema.
- Do not add API keys to source control or client-side environment variables.
- Do not enable publishing or scheduled jobs until authentication, persistence, quotas, audit logging and rollback are implemented and reviewed.
- Keep the dashboard non-indexable. It is an internal operations tool, not a public SEO landing page.

## Local development

```bash
npm install
npm run dev
```

## Quality checks

```bash
npm run typecheck
npm run test
npm run build
```

## Roadmap

See [docs/seo-agent/IMPLEMENTATION_PLAN.md](docs/seo-agent/IMPLEMENTATION_PLAN.md).
