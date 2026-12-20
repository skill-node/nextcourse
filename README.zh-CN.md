# NextCourse

**先设计一门分享课，再生成可离线演示的 HTML 课件。**

NextCourse 5.0 开源版专注 30–90 分钟的专业分享、内部知识分享和短讲。通过对话确认受众、定位、学习成果与知识架构，再逐页规划、审阅、生成课件。用户保留课程设计判断，输出是可编辑的 Markdown、HTML 和离线演示目录。

## 安装

需要 Node.js 20+ 和支持 Agent Skills 的智能体。截图与 PDF 需要 Chrome/Chromium。

```sh
npx skills add skill-node/nextcourse
npm i -g nextcourse
nextcourse doctor
```

在目标工作目录启动智能体，指定课程主题、受众和时长。三个技能分别负责入口路由、课程设计和幻灯片开发。

## 一门分享课的工作流

1. 确认课程受众、使用场景、时长与价值主张。
2. 写 3–5 条有 Bloom 动词和成功标准的学习成果；按 Hook → Concept → Demo → Practice → Takeaway 组织模块。
3. 保存 `courses/<name>/course.meta.md`，用 `nextcourse check <name>` 检查。
4. 审阅逐页 `slide-plan.md`，再编写 HTML 幻灯片（含讲师备注）。
5. `nextcourse render <name>` 校验并构建，`nextcourse shot <name> --check` 检查溢出。
6. `nextcourse export <name>` 输出自包含离线演示目录。也可导出 PDF 与逐页讲稿。

八套主题支持配色和字体切换。课件内容由源文件维护，交付物可本地双击打开。

- [课程演示](https://course.skillnode.ai/demo/)
- [主题展板](https://course.skillnode.ai/gallery/)
- [CLI 手册](CLI_MANUAL.md)

## 企业培训

半天至一天的工作坊、系统培训项目、讲师与学员材料及正式评估由 [NextCourse 企业培训课程开发专家团](https://skillnode.ai/products/nextcourse/) 提供。

开源代码采用 MIT 协议，第三方组件许可证见 [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md)。
