var promisify = require('util').promisify;
var resolve = promisify(require('resolve'));
var addPrefix = require('./add-prefix');
var hasExtensions = require('./has-extensions');

module.exports = function (id, base, opts) {
    var prefix = opts.prefix;
    var prefixedId = prefix ? addPrefix(id, prefix) : id;
    var extensions = opts.extensions;
    var resolveOpts = {
        basedir: base,
        extensions: opts.extensions,
        moduleDirectory: [
            'node_modules',
            'web_modules'
        ],
        paths: opts.path,
        packageFilter: function (pkg) {
            if (pkg.style) {
                pkg.main = pkg.style;
            } else if (
                !pkg.main ||
                !hasExtensions(pkg.main, extensions)
            ) {
                pkg.main = 'index' + extensions[0];
            }
            return pkg;
        }
    };

    return resolve('./' + prefixedId, resolveOpts)
        .catch(() => {
            if (!prefix) {
                throw Error();
            }
            return resolve(prefixedId, resolveOpts);
        })
        .catch(() => resolve('./' + id, resolveOpts))
        .catch(() => resolve(id, resolveOpts));
};
