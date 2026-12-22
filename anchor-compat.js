'use strict'

/**
 * The anchor version used by Sails 0.12 (model validations) expects validator 4, which has known
 * vulnerabilities. This redefines the anchor rules that use validator so they work with validator 13,
 * which only accepts strings, and keeps the old meaning of the rules that changed between versions.
 */
const validator = require('validator');
const rules = require(require.resolve('anchor/lib/match/rules', {paths: [require.resolve('waterline')]}));

const str = value => value === null || value === undefined || Number.isNaN(value) ? '' : String(value);
const toDate = value => new Date(value instanceof Date ? value : Date.parse(value));

// Rules can be declared as `rule: true`, which is not a valid option for validator
const use = name => (x, opt) => opt === true || opt === undefined ? validator[name](str(x)) : validator[name](str(x), opt);

const isNull = x => str(x).length === 0;
const isInt = (x, opt) => validator.isInt(str(x), Object.assign({allow_leading_zeroes: false}, opt));
const isDate = x => !isNaN(Date.parse(str(x)));
const isUUID = version => x => validator.isUUID(str(x), version);
const matches = (x, regex) => validator.matches(str(x), regex);
const contains = (x, value) => str(x).includes(str(value));
const isIn = (x, values) => validator.isIn(str(x), Array.isArray(values) ? values.map(str) : values);
const isLength = (x, min, max) => validator.isLength(str(x), {min, max});

Object.assign(rules, {
  required: x => !isNull(x),
  notEmpty: x => !isNull(x || ''),
  notNull: x => !isNull(x),

  alpha: use('isAlpha'),
  alphanumeric: use('isAlphanumeric'),
  numeric: x => /^[-+]?[0-9]+$/.test(str(x)),
  email: use('isEmail'),
  url: use('isURL'),
  urlish: x => matches(x, /^\s([^\/]+\.)+.+\s*$/),
  ip: use('isIP'),
  ipv4: x => validator.isIP(str(x), 4),
  ipv6: x => validator.isIP(str(x), 6),
  creditcard: use('isCreditCard'),
  uuid: isUUID('loose'),
  uuidv3: isUUID(3),
  uuidv4: isUUID(4),

  int: isInt,
  integer: isInt,
  decimal: use('isFloat'),
  float: use('isFloat'),

  date: isDate,
  datetime: isDate,
  after: (x, date) => toDate(str(x)) > toDate(date || new Date()),
  before: (x, date) => toDate(str(x)) < toDate(date || new Date()),

  hexadecimal: use('isHexadecimal'),
  hexColor: use('isHexColor'),
  lowercase: use('isLowercase'),
  uppercase: use('isUppercase'),

  equals: (x, value) => str(x) === str(value),
  contains,
  notContains: (x, value) => !contains(x, value),
  in: isIn,
  notIn: (x, values) => !isIn(x, values),
  minLength: (x, min) => isLength(x, min),
  maxLength: (x, max) => isLength(x, 0, max),

  is: matches,
  regex: matches,
  notRegex: (x, regex) => !matches(x, regex)
});
