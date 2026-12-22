'use strict'

/**
 * The pg version used by sails-postgresql only opens a socket whose readyState is `closed`.
 * Since Node.js 14 a new socket reports `open`, so the connection would hang forever.
 */
const pgPath = require.resolve('pg', {paths: [require.resolve('sails-postgresql')]});
const Connection = require(require.resolve('./connection', {paths: [require('path').dirname(pgPath)]}));
const connect = Connection.prototype.connect;

Connection.prototype.connect = function (port, host) {
  const isNewSocket = this.stream.pending && !this.stream.connecting;

  if (isNewSocket) Object.defineProperty(this.stream, 'readyState', {value: 'closed', configurable: true});
  connect.call(this, port, host);
  if (isNewSocket) delete this.stream.readyState;
};
