# NextCourse CLI · 5.0

Node.js 20+. The working directory defaults to the current directory (`NEXTCOURSE_HOME` overrides it). Course sources live in `courses/<name>/`.

| Command | Purpose |
|---|---|
| `nextcourse doctor` | Verify runtime and assets |
| `nextcourse docs [agent\|cli\|design-system\|domains]` | Print installed documentation |
| `nextcourse new <name>` | Create a short talk outline; optional `--scale S` |
| `nextcourse list` | List courses |
| `nextcourse check <name>` | Validate outcomes and declared page count |
| `nextcourse lint <name>` | Validate slide styles |
| `nextcourse animate <name> [--strip]` | Add or remove standard animations |
| `nextcourse build <name>` | Build deck.html |
| `nextcourse render <name>` | Lint and build |
| `nextcourse shot <name> [--check]` | Screenshot and inspect overflow (Chrome) |
| `nextcourse export <name> [output-dir]` | Export portable HTML presentation |
| `nextcourse pdf <name> [out.pdf] [--theme print-light]` | Print-ready PDF (Chrome) |
| `nextcourse notes <name>` | Extract slide notes to handout.md |
| `nextcourse themes` | Generate theme gallery |

The slides are individual `slides/slide-XX.html` files, one section each. Use `nextcourse docs design-system` for the registered components. Edit source before rebuilding. `CHROME_PATH` selects a compatible browser. Use `nextcourse --help` for command overview.

The open-source edition supports independent short talks (S); enterprise workshops and programme development are available via [NextCourse team](https://skillnode.ai/products/nextcourse/).
