'use strict';
/**
 * course-model.js — 课程数据模型（零依赖）
 *
 * 读取课程大纲与实际幻灯片，供 check.js 使用：
 *   course.meta.md       构建契约: frontmatter (含 outcomes) + 页面级大纲
 *   slides/*.html        实际页数 + 演讲备注
 *
 * 这里只做**解析**，不做判断。所有「该不该报警」的规则都在 check.js 里，
 */

const fs   = require('fs');
const path = require('path');

// ─── 小工具 ──────────────────────────────────────────────────────────────────

// 「中文书名号占位」= 模板没填, 一律当空处理
const PLACEHOLDER = /^[「『][\s\S]*[」』]$/;

function isBlank(v) {
    const s = String(v == null ? '' : v).trim();
    return !s || s === '—' || s === '-' || PLACEHOLDER.test(s);
}

// 报告里显示名称: 占位符统一显示成「未填」, 免得出现「「模块名」」这种套娃
function label(v) {
    return isBlank(v) ? '未填' : String(v).replace(/^[「『]|[」』]$/g, '');
}

function unquote(v) {
    const s = String(v).trim();
    if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
    return s;
}

// 逗号分隔但要跳过引号内的逗号: {do: "a, b", bloom: apply}
function splitTopLevel(s, sep = ',') {
    const out = [];
    let cur = '', quote = null;
    for (const ch of s) {
        if (quote) {
            if (ch === quote) quote = null;
            cur += ch;
        } else if (ch === '"' || ch === "'") {
            quote = ch; cur += ch;
        } else if (ch === sep) {
            out.push(cur); cur = '';
        } else {
            cur += ch;
        }
    }
    if (cur.trim()) out.push(cur);
    return out;
}

function splitKV(line) {
    const i = line.indexOf(':');
    if (i < 1) return null;
    return [line.slice(0, i).trim(), unquote(line.slice(i + 1))];
}

const CN_NUM = { 一:1, 二:2, 三:3, 四:4, 五:5, 六:6, 七:7, 八:8, 九:9, 十:10 };

function moduleNo(text) {
    const m = String(text).match(/模块\s*([一二三四五六七八九十]|\d+)/);
    if (!m) return null;
    return CN_NUM[m[1]] || parseInt(m[1], 10);
}

/**
 * frontmatter 解析: 标量 + outcomes 列表。
 * outcomes 两种写法都支持——
 *   - { do: "...", bloom: apply, success: "..." }          流式 (S 档模板)
 *   - id: LO1                                              块式
 *     do: "..."
 */
function parseFrontmatter(src) {
    const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    const result = { scalars: {}, outcomes: [] };
    if (!m) return result;

    const lines = m[1].split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim() || /^\s*#/.test(line)) continue;
        if (!/^\S/.test(line)) continue;
        const kv = splitKV(line);
        if (!kv) continue;
        const [key, val] = kv;
        if (key === 'outcomes' && !val) {
            let item = null;
            while (i + 1 < lines.length && (!lines[i + 1].trim() || /^\s/.test(lines[i + 1]))) {
                const sub = lines[++i];
                if (!sub.trim()) continue;
                const dash = sub.match(/^\s*-\s*(.*)$/);
                if (dash) {
                    item = {};
                    result.outcomes.push(item);
                    const body = dash[1].trim();
                    if (body.startsWith('{')) {
                        for (const part of splitTopLevel(body.replace(/^\{|\}\s*$/g, ''))) {
                            const p = splitKV(part);
                            if (p) item[p[0]] = p[1];
                        }
                    } else {
                        const p = splitKV(body);
                        if (p) item[p[0]] = p[1];
                    }
                } else if (item) {
                    const p = splitKV(sub);
                    if (p) item[p[0]] = p[1];
                }
            }
        } else {
            result.scalars[key] = val;
        }
    }
    return result;
}

// ─── 载入 ────────────────────────────────────────────────────────────────────

/**
 * @param {string} root  仓库根目录
 * @param {string} name  课程名
 * @returns {object|null} null 表示课程或 meta 不存在
 */
function loadCourse(root, name) {
    const dir      = path.join(root, 'courses', name);
    const metaPath = path.join(dir, 'course.meta.md');
    if (!fs.existsSync(metaPath)) return null;

    const metaSrc = fs.readFileSync(metaPath, 'utf8');
    const { scalars: meta, outcomes: rawOutcomes } = parseFrontmatter(metaSrc);

    const scale = (meta.scale || 'S').toUpperCase();

    // 没写 id 的按顺序补 LO1..LOn, 后面的矩阵才有得引用
    const outcomes = rawOutcomes.map((o, i) => ({
        id: o.id || `LO${i + 1}`,
        do: o.do || '',
        bloom: (o.bloom || '').toLowerCase(),
        success: o.success || '',
    }));

    // meta 正文: ### 标题（N 张）
    const headings = [];
    for (const line of metaSrc.split(/\r?\n/)) {
        const h = line.match(/^###\s+(.*?)\s*$/);
        if (!h) continue;
        const text = h[1];
        const pages = text.match(/[（(]\s*(\d+)\s*张/);
        headings.push({
            text,
            no: moduleNo(text),
            pages: pages ? parseInt(pages[1], 10) : null,
            name: text.replace(/^模块\s*[一二三四五六七八九十\d]+\s*[:：]?\s*/, '')
                      .replace(/[（(][^）)]*[）)]\s*$/, '').trim(),
        });
    }

    // ── slides ──
    const slidesDir = path.join(dir, 'slides');
    const slideFiles = fs.existsSync(slidesDir)
        ? fs.readdirSync(slidesDir).filter(f => f.endsWith('.html')).sort()
        : [];
    const stripTags = s => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const slides = slideFiles.map(f => {
        const src  = fs.readFileSync(path.join(slidesDir, f), 'utf8');
        const h2   = src.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i);
        const note = src.match(/<aside\b[^>]*class\s*=\s*["'][^"']*\bnotes\b[^"']*["'][^>]*>([\s\S]*?)<\/aside>/i);
        return {
            file: f,
            title: h2 ? stripTags(h2[1]) : '',
            notes: note ? stripTags(note[1]) : '',
            html: src,
            has: cls => new RegExp(`class\\s*=\\s*["'][^"']*\\b${cls}\\b`).test(src),
        };
    });

    return {
        name, dir, metaPath, metaSrc,
        meta, title: unquote(meta.title || name),
        scale, outcomes, headings,
        slides,
        declaredPages: headings.reduce((n, h) => n + (h.pages || 0), 0),
    };
}

module.exports = { isBlank, parseFrontmatter, loadCourse };
