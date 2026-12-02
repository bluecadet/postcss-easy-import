const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const resolveModule = require('../lib/resolve-module.js');

const resolve = p => path.resolve('fixtures/module', p);

process.chdir(__dirname);

test('should resolve file (css)', () => {
    return resolveModule('index', path.resolve('fixtures/module'), {
        extensions: ['.css', '.scss']
    }).then(result => {
        assert.strictEqual(result, resolve('index.css'));
    });
});

test('should resolve file (scss)', () => {
    return resolveModule('index', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css']
    }).then(result => {
        assert.strictEqual(result, resolve('index.scss'));
    });
});

test('should resolve file with extension', () => {
    return resolveModule('index.css', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css']
    }).then(result => {
        assert.strictEqual(result, resolve('index.css'));
    });
});

test('should resolve local module (css)', () => {
    return resolveModule('module-1', path.resolve('fixtures/module'), {
        extensions: ['.css', '.scss']
    }).then(result => {
        assert.strictEqual(result, resolve('module-1/main.css'));
    });
});

test('should resolve local module (index.scss)', () => {
    return resolveModule('module-2', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css']
    }).then(result => {
        assert.strictEqual(result, resolve('module-2/index.scss'));
    });
});

test('should resolve file via path', () => {
    return resolveModule('foo', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css'],
        path: [
            resolve('path-1'),
            resolve('path-2')
        ]
    }).then(result => {
        assert.strictEqual(result, resolve('path-1/foo.css'));
    });
});

test('should resolve prefixed file', () => {
    return resolveModule('bar', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css'],
        prefix: '_'
    }).then(result => {
        assert.strictEqual(result, resolve('_bar.css'));
    });
});

test('should resolve prefixed local module', () => {
    return resolveModule('module-3', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css'],
        prefix: '_'
    }).then(result => {
        assert.strictEqual(result, resolve('_module-3/index.scss'));
    });
});

test('should resolve prefixed file via path', () => {
    return resolveModule('foo', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css'],
        prefix: '_',
        path: [
            resolve('path-1')
        ]
    }).then(result => {
        assert.strictEqual(result, resolve('path-1/_foo.css'));
    });
});

test('should fallback and resolve non-prefix file if only match', () => {
    return resolveModule('path-2/foo', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css'],
        prefix: '_'
    }).then(result => {
        assert.strictEqual(result, resolve('path-2/foo.css'));
    });
});

test('should fallback and resolve non-prefix file via path', () => {
    return resolveModule('foo', path.resolve('fixtures/module'), {
        extensions: ['.scss', '.css'],
        prefix: '_',
        path: [
            resolve('path-2')
        ]
    }).then(result => {
        assert.strictEqual(result, resolve('path-2/foo.css'));
    });
});
