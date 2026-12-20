# NextCourse CLI · 5.0

需要 Node.js 20+。默认在当前工作目录的 `courses/<name>/` 保存课程源，可设置 `NEXTCOURSE_HOME`。截图和 PDF 需要 Chrome，可通过 `CHROME_PATH` 指定。

| 命令 | 用途 |
|---|---|
| `nextcourse doctor` | 自检 |
| `nextcourse docs [agent\|cli\|design-system\|domains]` | 内置文档 |
| `nextcourse new <name>` | 初始化 S 档课程（可选 `--scale S`） |
| `nextcourse list` | 列出课程 |
| `nextcourse check <name>` | 校验学习成果与页数 |
| `nextcourse lint <name>` | 校验课件样式 |
| `nextcourse animate <name> [--strip]` | 添加或移除标准动效 |
| `nextcourse build <name>` | 构建 deck.html |
| `nextcourse render <name>` | 样式校验并构建 |
| `nextcourse shot <name> [--check]` | 截图和溢出检测 |
| `nextcourse export <name> [outdir]` | 自包含离线演示 |
| `nextcourse pdf <name> [out.pdf] [--theme print-light]` | 导出 PDF |
| `nextcourse notes <name>` | 提取备注至 handout.md |
| `nextcourse themes` | 生成主题展板 |

每页使用单独的 `slides/slide-XX.html`，每文件一个 section。组件参考 `nextcourse docs design-system`。修改源文件并重新构建。企业培训工作坊及项目开发请见 [专家团](https://skillnode.ai/products/nextcourse/)。
