var fs = require('fs');
var path = require('path');
var addPrefix = require('./add-prefix');
var hasPrefix = require('./has-prefix');
var hasExtensions = require('./has-extensions');

async function glob(pattern, cwd) {
    var files = await Array.fromAsync(fs.promises.glob(pattern, { cwd }));
    // native glob order is filesystem-dependent; sort for stable output
    return files.sort().map(file => path.join(cwd, file));
}

module.exports = async function resolveGlob(id, base, opts) {
    var prefix = opts.prefix;
    var extensions = opts.extensions;
    var dirs = [base].concat(opts.path);
    // search in modules if non-relative filepath given
    if (id[0] !== '.') {
        dirs = dirs.concat([
            'node_modules',
            'web_modules'
        ]);
    }
    var ids = prefix ? [addPrefix(id, prefix), id] : [id];

    var patterns = dirs.flatMap(dir => [''].concat(extensions).flatMap(
        ext => ids.map(i => glob(i + ext, path.resolve(dir)))
    ));
    var files = new Set((await Promise.all(patterns)).flat());

    // Allows a file through if it has a prefix. If it doesn't have a prefix
    // the files kept so far are checked to see if a prefixed version exists.
    var kept = [];
    files.forEach(file => {
        var name = path.basename(file);
        if (
            !prefix ||
            hasPrefix(file, prefix) ||
            !kept.some(k => path.basename(k) === prefix + name)
        ) {
            kept.push(file);
        }
    });
    return kept.filter(file => hasExtensions(file, extensions));
};
