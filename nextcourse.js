#!/usr/bin/env node
'use strict';

const { spawnSync } = require('child_process');
const fs   = require('fs');
const path = require('path');

const { PKG_ROOT, WORK_ROOT, COURSES_DIR, pkg, courseDir, findChrome } = require('./paths');

const VERSION = require('./package.json').version;
const [,, cmd, ...rest] = process.argv;

// ─── 工具 ────────────────────────────────────────────────────────────────────

// 子进程继承调用者的 cwd —— 它们各自 require('./paths') 时要算出同一个 WORK_ROOT。
// V3 这里写死 { cwd: ROOT }，那是课程被锁在仓库里的根因。
function run(script, args = [], extraEnv = {}) {
    const result = spawnSync(
        process.execPath,
        [pkg(script), ...args],
        { stdio: 'inherit', env: { ...process.env, ...extraEnv } }
    );
    return result.status ?? 0;
}

function die(msg) {
    console.error(`ERROR: ${msg}`);
    process.exit(1);
}

function requireName(cmd) {
    if (!rest[0] || rest[0].startsWith('-') || path.basename(rest[0]) !== rest[0] || ['.', '..'].includes(rest[0])) die(`Usage: nextcourse ${cmd} <course-name>`);
    return rest[0];
}

function requireShareCourse(name) {
    if (rest.some(arg => arg === '--recipe' || arg.startsWith('--recipe=') || arg === '--with-package')) {
        die('NextCourse 开源版仅支持独立分享课 S。企业培训课程开发请访问 https://skillnode.ai/products/nextcourse/');
    }
    const dir = courseDir(name);
    const metaFile = path.join(dir, 'course.meta.md');
    if (fs.existsSync(path.join(dir, 'course.compose.json')) || fs.existsSync(path.join(dir, 'course.blueprint.md'))) {
        die('此课程为企业培训或组合课程，请使用对应完整工具。');
    }
    if (fs.existsSync(metaFile)) {
        const { parseFrontmatter } = require('./course-model');
        const { scalars } = parseFrontmatter(fs.readFileSync(metaFile, 'utf8'));
        if ((scalars.scale || 'S').toUpperCase() !== 'S' || scalars.blueprint) die('开源版仅支持 S 档分享课。');
    }
    return dir;
}

const commands = {
    list() {
        const coursesDir = COURSES_DIR;
        if (!fs.existsSync(coursesDir)) {
            console.log(`\n  (${WORK_ROOT} 下还没有 courses/)\n`);
            return;
        }
        const entries = fs.readdirSync(coursesDir, { withFileTypes: true })
            .filter(e => e.isDirectory() && !e.name.startsWith('.'));
        if (entries.length === 0) {
            console.log('\n  (暂无课程)\n');
            return;
        }

        console.log(`\nNextCourse — 课程列表  (${coursesDir})`);
        console.log('─'.repeat(60));
        for (const e of entries) {
            const dir = path.join(coursesDir, e.name);
            const hasMeta  = fs.existsSync(path.join(dir, 'course.meta.md'));
            const slidesDir = path.join(dir, 'slides');
            const slideCount = fs.existsSync(slidesDir)
                ? fs.readdirSync(slidesDir).filter(f => f.endsWith('.html')).length
                : 0;
            const hasDeck  = fs.existsSync(path.join(dir, 'deck.html'));
            const hasExport = fs.existsSync(path.join(dir, 'export', 'index.html'));
            const flags = [
                hasMeta     ? '✓ meta'           : '✗ meta',
                slideCount  ? `✓ ${slideCount} slides` : '✗ slides',
                hasDeck     ? '✓ deck'            : '· deck',
                hasExport   ? '✓ export'          : '· export',
            ].join('  ');
            console.log(`  ${e.name.padEnd(24)} ${flags}`);
        }
        console.log('');
    },

    new() {
        const name = requireName('new');
        const dir  = courseDir(name);
        if (fs.existsSync(dir)) die(`课程 "${name}" 已存在: ${dir}`);

        const flags = rest.slice(1);
        if (flags.length && !(flags.length === 1 && flags[0] === '--scale=S') && !(flags.length === 2 && flags[0] === '--scale' && flags[1] === 'S')) {
            die('开源版 new 仅支持 S 档分享课。');
        }
        fs.mkdirSync(path.join(dir, 'slides'), { recursive: true });
        fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });

        const meta = `---
title: "${name}"
template: standard
theme: bold-signal
audience: "目标受众"
positioning: "核心价值主张（1句话）"
outcomes:
  - { do: "动词开头的行为", bloom: apply, success: "成功标准" }
  - { do: "动词开头的行为", bloom: analyze, success: "成功标准" }
  - { do: "动词开头的行为", bloom: create, success: "成功标准" }
---

## 课程大纲

### 模块一：（标题）
- ...

### 模块二：（标题）
- ...
`;
        fs.writeFileSync(path.join(dir, 'course.meta.md'), meta, 'utf8');

        console.log(`\n  ✓  分享课目录已创建: ${dir}`);
        console.log('     编辑 course.meta.md 填写大纲');
        console.log(`     或让 agent 跑 nextcourse-design 技能做对话式设计\n`);
    },

    check() {
        const name = requireName('check');
        requireShareCourse(name);
        process.exit(run('check.js', [name]));
    },

    lint() {
        const name = requireName('lint');
        requireShareCourse(name);
        process.exit(run('lint-slides.js', [name]));
    },

    animate() {
        const name = requireName('animate');
        requireShareCourse(name);
        process.exit(run('animate-slides.js', rest));
    },

    build() {
        const name = requireName('build');
        requireShareCourse(name);
        process.exit(run('build.js', [name]));
    },

    render() {
        const name = requireName('render');
        requireShareCourse(name);
        const lintCode = run('lint-slides.js', [name]);
        if (lintCode !== 0) process.exit(lintCode);
        process.exit(run('build.js', [name]));
    },

    export() {
        const name = requireName('export');
        requireShareCourse(name);
        process.exit(run('export.js', rest));
    },

    pdf() {
        const name = requireName('pdf');
        requireShareCourse(name);
        process.exit(run('pdf.js', rest));
    },

    shot() {
        const name = requireName('shot');
        requireShareCourse(name);
        process.exit(run('shot.js', rest));
    },

    themes() {
        process.exit(run('theme-gallery.js', rest));
    },

    notes() {
        const name      = requireName('notes');
        const activeDir = requireShareCourse(name);
        const slidesDir = path.join(activeDir, 'slides');
        if (!fs.existsSync(slidesDir)) die(`slides/ not found: ${slidesDir}`);
        const files = fs.readdirSync(slidesDir).filter(f => f.endsWith('.html')).sort();
        if (files.length === 0) die('slides/ 目录为空');

        let title = name;
        const metaPath = path.join(activeDir, 'course.meta.md');
        if (fs.existsSync(metaPath)) {
            const m = fs.readFileSync(metaPath, 'utf8').match(/^title:\s*["']?(.+?)["']?\s*$/m);
            if (m) title = m[1];
        }

        const stripTags = s => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
        const out = [
            `# ${title} — 讲师手册`,
            '',
            '> 由 `nextcourse notes` 自动生成，来源为各 slide 的演讲备注（aside.notes）。',
            '> 修改备注请编辑 slides/slide-XX.html 后重新生成，不要直接改本文件。',
            '',
        ];
        let noteCount = 0;
        files.forEach((f, i) => {
            const src  = fs.readFileSync(path.join(slidesDir, f), 'utf8');
            const h2   = src.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
            const note = src.match(/<aside\b[^>]*class\s*=\s*["'][^"']*\bnotes\b[^"']*["'][^>]*>([\s\S]*?)<\/aside>/i);
            if (note) noteCount++;
            out.push(`## ${String(i + 1).padStart(2, '0')}. ${h2 ? stripTags(h2[1]) : '(无标题页)'}`);
            out.push('');
            out.push(note ? stripTags(note[1]) : '_（本页无备注）_');
            out.push('');
        });

        const outPath = path.join(activeDir, 'handout.md');
        fs.writeFileSync(outPath, out.join('\n'), 'utf8');
        console.log(`\n  ✓  讲师手册已生成: ${outPath}`);
        console.log(`     共 ${files.length} 页, 其中 ${noteCount} 页有演讲备注`);
        console.log('');
    },

    // 技能的第一步统一调它: 确认引擎在、Node 版本够、Chrome 有没有,
    // 并把当前的 WORK_ROOT 报出来 —— 路径语义是新用户最容易懵的地方。
    doctor() {
        const nodeMajor = Number(process.versions.node.split('.')[0]);
        const chrome = findChrome();

        const ok = s => `  ✓  ${s}`;
        const no = s => `  ✗  ${s}`;
        const meh = s => `  ·  ${s}`;

        console.log(`\nNextCourse doctor — v${VERSION}`);
        console.log('─'.repeat(60));
        console.log(nodeMajor >= 20
            ? ok(`Node ${process.versions.node}`)
            : no(`Node ${process.versions.node} —— 需要 20 或更高`));
        console.log(ok(`引擎位置   ${PKG_ROOT}`));
        console.log(ok(`工作目录   ${WORK_ROOT}${process.env.NEXTCOURSE_HOME ? '  (NEXTCOURSE_HOME)' : '  (当前目录)'}`));
        console.log(fs.existsSync(COURSES_DIR)
            ? ok(`课程目录   ${COURSES_DIR}`)
            : meh(`课程目录   还没有 —— nextcourse new <name> 会建`));
        console.log(chrome
            ? ok(`Chrome     ${chrome}`)
            : meh('Chrome     未找到 —— shot（截图/溢出检测）与 pdf（导出）不可用，其余命令不受影响'));

        // 资产完整性: npm 打包漏文件的话，这里会先炸而不是等到 build 出一个没样式的 deck
        const missing = ['lib/dist/reveal.js', 'shared_styles/tokens.css', 'templates/master_template.html']
            .filter(rel => !fs.existsSync(pkg(rel)));
        console.log(missing.length
            ? no(`引擎资产缺失: ${missing.join(', ')}`)
            : ok('引擎资产   完整'));
        console.log('');
        process.exit(nodeMajor >= 20 && missing.length === 0 ? 0 : 1);
    },

    // 把内置文档打到 stdout。技能靠这个读设计系统, 不必把几万字复制进提示词。
    docs() {
        const REGISTRY = {
            'design-system': ['DESIGN-SYSTEM.md', '24 个组件的完整参考 —— 写幻灯片前必读'],
            'agent':         ['AGENT.md',         '目录结构 / 工作流 / 硬规则总览'],
            'cli':           ['CLI_MANUAL.md',    '全部命令的详细说明'],
            'domains':       ['docs/domains.md',  '题材域适配表：不同主题该用什么活动与组件'],
        };
        const key = rest[0];
        if (!key || !REGISTRY[key]) {
            console.log('\n内置文档:\n');
            for (const [k, [, desc]] of Object.entries(REGISTRY)) {
                console.log(`  nextcourse docs ${k.padEnd(15)} ${desc}`);
            }
            console.log('');
            process.exit(key ? 1 : 0);
        }
        const file = pkg(REGISTRY[key][0]);
        if (!fs.existsSync(file)) die(`文档缺失: ${REGISTRY[key][0]}（引擎安装不完整，跑 nextcourse doctor）`);
        process.stdout.write(fs.readFileSync(file, 'utf8'));
    },

    version() {
        console.log(VERSION);
    },

    help() {
        console.log(`
NextCourse ${VERSION} — 开源分享课开发工具

  nextcourse doctor                    环境检查
  nextcourse docs [agent|design-system|cli|domains]
  nextcourse list                      课程列表
  nextcourse new <name>                创建 S 档分享课
  nextcourse check <name>              学习成果与大纲校验
  nextcourse lint <name>               课件样式校验
  nextcourse animate <name> [--strip]  组件动画
  nextcourse build <name>              构建 HTML
  nextcourse render <name>             lint + build
  nextcourse export <name> [outdir]    导出离线课件
  nextcourse notes <name>              导出逐页讲稿
  nextcourse pdf <name> [out.pdf]       PDF（需 Chrome）
  nextcourse shot <name> [--check]      截图和溢出检测（需 Chrome）
  nextcourse themes                    主题展板

工作目录: ${WORK_ROOT}
企业培训工作坊与培训项目: https://skillnode.ai/products/nextcourse/
`);
    },
};

// ─── 入口 ────────────────────────────────────────────────────────────────────

if (!cmd || cmd === '--help' || cmd === '-h') {
    commands.help();
    process.exit(0);
}

if (cmd === '--version' || cmd === '-v') {
    commands.version();
    process.exit(0);
}

if (!Object.hasOwn(commands, cmd)) {
    console.error(`未知命令: ${cmd}`);
    console.error(`运行 nextcourse --help 查看可用命令`);
    process.exit(1);
}

commands[cmd]();
