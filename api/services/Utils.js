module.exports = {
  Object: {
    clean: function clean(obj) {
      for (var key in obj) {
        if (JSON.stringify(obj[key]) == "{}" || !obj[key]) {
          delete obj[key];
        } else if (typeof obj[key] == "object") {
          obj[key] = this.clean(obj[key]);
        }
      }
      return obj;
    }
  },

  getLocalAddress() {
    const interfaces = Object.values(require('os').networkInterfaces()).flat();
    const external = interfaces.find(i => i.family === 'IPv4' && !i.internal);
    return external ? external.address : '127.0.0.1';
  },

  isRuntimeVersionSupported() {
    const minRequiredNodeVersion = '20.0.0';
    const semver = require('semver');
    return semver.gte(process.versions.node, minRequiredNodeVersion);
  }
}
