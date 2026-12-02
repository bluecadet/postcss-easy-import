const test = require('node:test');
const assert = require('node:assert');
const easyImport = require('..');
const path = require('path');
const postcss = require('postcss');

const msg = err => 'postcss-easy-import: ' + err;

process.chdir(__dirname);

function preprocess(input, output, opts) {
    return postcss([ easyImport(opts) ]).process(input)
        .then(result => {
            assert.strictEqual(result.css, output);
            assert.strictEqual(result.warnings().length, 0);
        });
}

test('should fail on incorrect \'prefix\'', () => {
    assert.throws(() => {
        easyImport({
            prefix: 1
        });
    }, { message: msg('\'prefix\' option should be a string or false') });
});

test('should not fail on correct \'prefix\'', () => {
    assert.doesNotThrow(() => {
        easyImport({
            prefix: 'some string'
        });
    });

    assert.doesNotThrow(() => {
        easyImport({
            prefix: false
        });
    });
});

test('should fail on incorrect \'extensions\'', () => {
    const error = msg(
        '\'extensions\' option should be string or array of strings'
    );

    assert.throws(() => {
        easyImport({
            extensions: 1
        });
    }, { message: error });

    assert.throws(() => {
        easyImport({
            extensions: ''
        });
    }, { message: error });

    assert.throws(() => {
        easyImport({
            extensions: []
        });
    }, { message: error });

    assert.throws(() => {
        easyImport({
            extensions: ['']
        });
    }, { message: error });
});

test('should not fail on correct \'extensions\'', () => {
    assert.doesNotThrow(() => {
        easyImport({
            extensions: '.css'
        });
    });

    assert.doesNotThrow(() => {
        easyImport({
            extensions: ['.css', '.scss']
        });
    });
});

test('should handle glob imports', () => {
    return preprocess(
        '@import "./*.css";\n',
        '.bar {\n    color: green;\n}\n.foo {\n    color: red;\n}\n',
        { root: path.resolve('./fixtures/integration') }
    );
});

test('should handle module imports', () => {
    return preprocess(
        '@import "./module/baz.css";\n',
        '.baz {\n    color: blue;\n}\n',
        { root: path.resolve('./fixtures/integration') }
    );
});

test('should handle glob and module imports together', () => {
    return preprocess(
        '@import "./module/baz.css";\n @import "./*.css";',
        '.baz {\n    color: blue;\n}\n.bar {\n    color: green;\n}\n.foo {\n    color: red;\n}',
        { root: path.resolve('./fixtures/integration') }
    );
});

test('should import glob from node_modules', () => {
    return preprocess(
        '@import "css.globtest/*.css"',
        '.bar {\n  color: green;\n}\n.foo {\n  color: tomato;\n}',
        {}
    );
});
