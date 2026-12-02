const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const addPrefix = require('../lib/add-prefix.js');
const hasPrefix = require('../lib/has-prefix.js');
const hasExtensions = require('../lib/has-extensions.js');

test('add-prefix', () => {
    assert.strictEqual(
        addPrefix('basename', '_'),
        '_basename'
    );
    assert.strictEqual(
        addPrefix('basename.ext', '_'),
        '_basename.ext'
    );
    assert.strictEqual(
        addPrefix('dirname/basename', '_'),
        path.normalize('dirname/_basename')
    );
    assert.strictEqual(
        addPrefix('dirname/basename.ext', '_'),
        path.normalize('dirname/_basename.ext')
    );
});

test('has-prefix', () => {
    assert.strictEqual(hasPrefix('_basename', '_'), true);
    assert.strictEqual(hasPrefix('basename', '_'), false);
    assert.strictEqual(hasPrefix('_basename.ext', '_'), true);
    assert.strictEqual(hasPrefix('basename.ext', '_'), false);
    assert.strictEqual(hasPrefix('dirname/_basename', '_'), true);
    assert.strictEqual(hasPrefix('dirname/basename', '_'), false);
    assert.strictEqual(hasPrefix('dirname/_basename.ext', '_'), true);
    assert.strictEqual(hasPrefix('dirname/basename.ext', '_'), false);
});

test('has-extensions', () => {
    assert.strictEqual(hasExtensions('filename', ['.css']), false);
    assert.strictEqual(hasExtensions('filename', ['.css', '.scss']), false);
    assert.strictEqual(hasExtensions('filename.css', ['.css']), true);
    assert.strictEqual(hasExtensions('filename.scss', ['.css', '.scss']), true);
    assert.strictEqual(hasExtensions('filename.rss', ['.css']), false);
    assert.strictEqual(hasExtensions('filename.rcss', ['.css', '.scss']), false);
});
