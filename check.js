#!/usr/bin/env node
'use strict';
const path = require('path');
const { loadCourse, isBlank } = require('./course-model');
const { WORK_ROOT, courseDir, requireCourse } = require('./paths');
const [,, courseName] = process.argv;
if (!courseName) { console.error('Usage: node check.js <course-name>'); process.exit(1); }
requireCourse(courseName, 'check');
const course = loadCourse(WORK_ROOT, courseName);
if (!course) { console.error(`ERROR: course.meta.md not found in ${courseDir(courseName)}`); process.exit(1); }
const { scale, outcomes, headings, slides, declaredPages } = course;
const slideCount = slides.length;
const issues = [];
const err = (code, msg) => issues.push({ level: 'error', code, msg });
const warn = (code, msg) => issues.push({ level: 'warn', code, msg });
const info = (code, msg) => issues.push({ level: 'info', code, msg });
if (scale !== 'S') err('scale', '开源版仅支持 S 档分享课');
// 2) 学习成果本身
const BLOOM = ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'];
if (outcomes.length === 0) {
    err('outcome', 'frontmatter 里没有 outcomes');
} else {
    if (outcomes.length < 3) warn('outcome', `只有 ${outcomes.length} 条学习成果（建议 3–5 条）`);
    if (outcomes.length > 5) warn('outcome', `有 ${outcomes.length} 条学习成果（建议不超过 5 条，宁缺毋滥）`);

    for (const o of outcomes) {
        if (!o.bloom) warn('outcome', `${o.id} 没写 bloom`);
        else if (!BLOOM.includes(o.bloom)) warn('outcome', `${o.id} 的 bloom "${o.bloom}" 不是 Bloom 六层之一`);
        if (isBlank(o.do)) err('outcome', `${o.id} 的 do 为空`);
        if (isBlank(o.success)) warn('outcome', `${o.id} 没写 success（成功标准）`);
    }
    if (!outcomes.some(o => BLOOM.indexOf(o.bloom) >= 2)) {
        warn('depth', '全部成果停留在 remember / understand 层——课程可能太浅，至少 1 条应达到 apply 及以上');
    }
}

if (slideCount === 0) {
    info('pages', 'slides/ 还没有页面——运行 nextcourse-slides 技能生成');
} else if (declaredPages === 0) {
    info('pages', 'meta 大纲没标页数（### 标题里写「（6 张）」），页数一致性跳过');
} else if (declaredPages !== slideCount) {
    warn('pages', `meta 大纲声明 ${declaredPages} 张，slides/ 实有 ${slideCount} 个`);
}

const errors   = issues.filter(i => i.level === 'error');
const warnings = issues.filter(i => i.level === 'warn');
const infos    = issues.filter(i => i.level === 'info');

const bloomTally = outcomes.reduce((acc, o) => {
    const k = o.bloom || '?';
    acc[k] = (acc[k] || 0) + 1;
    return acc;
}, {});

console.log(`\nNextCourse Check — ${courseName}`);
console.log('─'.repeat(56));
console.log(`  学习成果 : ${outcomes.length} 条  ${
    Object.entries(bloomTally).map(([k, v]) => `${k}×${v}`).join(' ') || ''}`);
console.log(`  页数     : meta 声明 ${declaredPages || '—'} 张 / slides/ 实有 ${slideCount} 个`);

const ICON = { error: '✗', warn: '⚠', info: '·' };
if (issues.length) {
    console.log('');
    for (const level of ['error', 'warn', 'info']) {
        for (const it of issues.filter(i => i.level === level)) {
            const line = `  ${ICON[level]}  [${it.code.padEnd(8)}]  ${it.msg}`;
            if (level === 'error') console.error(line); else console.log(line);
        }
    }
}

console.log(`\n${'─'.repeat(56)}`);
const tail = `${errors.length} error(s), ${warnings.length} warning(s), ${infos.length} note(s)`;
if (errors.length === 0) {
    console.log(`  PASS  教学设计闭环无阻断问题 — ${tail}\n`);
    process.exit(0);
} else {
    console.error(`  FAIL  ${tail}\n`);
    process.exit(1);
}
