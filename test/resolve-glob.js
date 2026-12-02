const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const resolveGlob = require('../lib/resolve-glob.js');

const resolve = p => path.resolve('fixtures/glob', p);

process.chdir(__dirname);

test('should resolve relative globs', () => {
    return resolveGlob('relative.*', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: []
    }).then(result => {
        assert.deepStrictEqual(result, [
            'relative.bar.scss',
            'relative.foo.css'
        ].map(resolve));
    });
});

test('should resolve globs without magic and extension', () => {
    return resolveGlob('ext', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: []
    }).then(result => {
        assert.deepStrictEqual(result, [
            'ext.css',
            'ext.scss'
        ].map(resolve));
    });
});

test('should resolve globs in paths', () => {
    return resolveGlob('path.*', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: [
            'path-1',
            'path-2'
        ].map(resolve)
    }).then(result => {
        assert.deepStrictEqual(result, [
            'path.0.css',
            'path-1/path.1-1.css',
            'path-1/path.1.3.scss',
            'path-2/path.2.css',
            'path-2/path.2.scss'
        ].map(resolve));
    });
});

test('should not resolve globs with empty extensions', () => {
    return resolveGlob('{path,relative}.*', path.resolve('fixtures/glob'), {
        extensions: [],
        path: [
            'path-1',
            'path-2'
        ].map(resolve)
    }).then(result => {
        assert.strictEqual(result.length, 0);
    });
});

test('should resolve prefixed files in favour of non-prefixed', () => {
    return resolveGlob('prefixed/prefix.*', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: [],
        prefix: '_'
    }).then(result => {
        assert.deepStrictEqual(result, [
            'prefixed/_prefix.foo.css',
            'prefixed/_prefix.foo.scss'
        ].map(resolve));
    });
});

test('should resolve non-prefixed files with the same name if prefixed cannot be found', () => {
    return resolveGlob('prefixed/without/*.*', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: [],
        prefix: '_'
    }).then(result => {
        assert.deepStrictEqual(result, [
            'prefixed/without/_baz.css',
            'prefixed/without/_foo.css',
            'prefixed/without/_z.css',
            'prefixed/without/bar.css',
            'prefixed/without/file.css'
        ].map(resolve));
    });
});

test('should resolve every match if prefix is not defined', () => {
    return resolveGlob('prefixed/without/*.*', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: []
    }).then(result => {
        assert.deepStrictEqual(result, [
            'prefixed/without/_baz.css',
            'prefixed/without/_foo.css',
            'prefixed/without/_z.css',
            'prefixed/without/bar.css',
            'prefixed/without/baz.css',
            'prefixed/without/file.css',
            'prefixed/without/foo.css',
            'prefixed/without/z.css'
        ].map(resolve));
    });
});

test('should resolve globs in node_modules', () => {
    return resolveGlob('css.globtest/*.css', path.resolve('fixtures/glob'), {
        extensions: ['.css', '.scss'],
        path: []
    }).then(result => {
        assert.deepStrictEqual(result, [
            path.resolve('node_modules/css.globtest/glob1.css')
        ]);
    });
});
