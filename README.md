# NextCourse

**Design a short course first, then build an offline-ready HTML presentation.**

NextCourse 5.0 is an open-source agent toolkit for 30–90 minute professional talks and internal knowledge sharing. It guides audience positioning, observable learning outcomes and course structure, then builds a reviewed slide plan and editable HTML deck with speaker notes.

[中文说明](README.zh-CN.md) · [Live demo](https://course.skillnode.ai/demo/) · [Themes](https://course.skillnode.ai/gallery/)

## Install

Node.js 20+ and an Agent Skills-compatible runtime are required. Chrome/Chromium is needed for screenshots and PDF.

```sh
npx skills add skill-node/nextcourse
npm i -g nextcourse
nextcourse doctor
```

Start your agent in your intended workspace and tell it about the topic, audience and duration. Three skills route requests, design the course and create slides.

## Workflow

1. Confirm audience, context, duration and value proposition.
2. Define 3–5 observable Bloom-level outcomes and success criteria; organize modules as Hook → Concept → Demo → Practice → Takeaway.
3. Save `courses/<name>/course.meta.md` and run `nextcourse check <name>`.
4. Review the slide plan, then write HTML slides with speaker notes.
5. Run `nextcourse render <name>` (lint and build) and `nextcourse shot <name> --check` to inspect overflow.
6. `nextcourse export <name>` produces a self-contained presentation folder. PDF and speaker-note exports are available.

Eight themes let you change design tokens independently from content. See the [CLI manual](CLI_MANUAL.en.md).

For complete training workshops, programme design, facilitator and learner materials and formal assessment, see the [NextCourse expert team](https://skillnode.ai/products/nextcourse/).

MIT licensed. Third-party licenses are documented in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
