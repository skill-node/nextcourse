'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const cli = path.join(root, 'nextcourse.js');

test('S workflow from installed-style CLI, with commercial boundaries', t => {
    const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'nextcourse-share-test-'));
    t.after(() => fs.rmSync(workspace, { recursive: true, force: true }));
    const run = (...args) => spawnSync(process.execPath, [cli, ...args], {
        cwd: workspace, encoding: 'utf8', env: { ...process.env, NEXTCOURSE_HOME: workspace },
    });
    const ok = (...args) => {
        const result = run(...args);
        assert.equal(result.status, 0, result.stdout + result.stderr);
        return result;
    };
    ok('doctor');
    ok('new', 'demo');
    assert.notEqual(run('new', 'workshop', '--scale', 'M').status, 0);
    assert.notEqual(run('new', 'programme', '--scale=L').status, 0);
    assert.equal(fs.existsSync(path.join(workspace, 'courses', 'workshop')), false);
    const course = path.join(workspace, 'courses', 'demo');
    fs.cpSync(path.join(root, 'examples', 'meeting-notes'), course, { recursive: true });
    ok('check', 'demo');
    ok('render', 'demo');
    ok('export', 'demo');
    ok('notes', 'demo');
    assert.ok(fs.existsSync(path.join(course, 'export', 'index.html')));
    assert.ok(fs.existsSync(path.join(course, 'export', 'lib', 'dist', 'reveal.js')));
    assert.ok(fs.readFileSync(path.join(course, 'handout.md'), 'utf8').includes('会议之后'));
    assert.notEqual(run('package', 'demo').status, 0);
    assert.notEqual(run('compose', 'demo').status, 0);
    assert.notEqual(run('export', 'demo', '--with-package').status, 0);
    fs.writeFileSync(path.join(course, 'course.blueprint.md'), '# Old blueprint');
    assert.notEqual(run('build', 'demo').status, 0);
    assert.notEqual(run('check', 'demo').status, 0);
});
