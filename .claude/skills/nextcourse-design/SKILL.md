---
name: nextcourse-design
description: 对话式设计 30–90 分钟分享课：课程定位、Bloom 学习成果、模块顺序与可编辑大纲。
---
# 分享课设计

运行 `nextcourse doctor`，确认目标工作目录。用用户的语言提问和输出。先确认主题、受众、场景、时长，避免重复询问已提供资料。开源版支持 S 档短讲，企业内训工作坊及完整教学交付请见 https://skillnode.ai/products/nextcourse/。

每阶段先问一两个关键问题，再给具体建议请用户确认。

1. 定位：学员是谁，为什么要学，离开后带走什么价值。
2. 学习成果：阅读 `references/bloom.md`；设计 3–5 条可观察行为，写明 Bloom 层次与成功标准；至少一条达到 apply 或更高。
3. 模块架构：按 Hook → Concept → Demo → Practice → Takeaway 设计，结合时长，保留练习与迁移场景。通用知识骨架与行业案例区分，涉及事实需核对来源。
4. 运行 `nextcourse new <name>`（已有课程保留源），编辑 `courses/<name>/course.meta.md`，示例如下。

```yaml
---
title: "分享主题"
template: standard
theme: bold-signal
scale: S
audience: "听众"
positioning: "价值主张"
outcomes:
  - { do: "解释核心概念", bloom: understand, success: "用自己的话举例" }
  - { do: "应用方法", bloom: apply, success: "完成一个练习" }
  - { do: "判断适用场景", bloom: analyze, success: "说明判断理由" }
---
```

正文使用 `## 课程大纲`，每模块用 `### 模块一：标题（N 张）`，逐条写页面内容。先确认大纲，再运行 `nextcourse check <name>`，将确认后的课程交给 nextcourse-slides。完整输出须能让用户阅读和修改。
