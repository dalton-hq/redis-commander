const { execSync } = require('node:child_process');
const { runInNewContext } = require('node:vm');
const chai = require('chai');
const { Command } = require('ioredis');
const myUtil = require("../lib/util");
const	expect = chai.expect;

describe('Browser bundle', function() {
  it('exposes the editor and command line modules without Node globals', function() {
    this.timeout(10000);
    // Capture the platform shell's output without replacing the local web asset.
    const script = execSync('npm run --silent bundle', {encoding: 'utf8'});
    // A successful build can still leave the page without its module exports.
    const browser = {};
    runInNewContext(script, browser);
    // The editor and command line share one browser global.
    const { CmdParser, losslessJSON, readline } = browser.redisCommanderModules;
    expect(new CmdParser([]).completer).to.be.a('function');
    expect(readline.createInterface).to.be.a('function');
    expect(losslessJSON.parse('9007199254740993').toString()).to.equal('9007199254740993');
  });
});

describe('Test util.js helpers', function() {
  const myUtil = require('../lib/util');

  describe('Test command split function', function() {

    it('test standard split', function () {
      const result = myUtil.split("set key value");
      expect(result).to.deep.equal(['set', 'key', 'value']);
    });

    it('test empty quotes', function () {
      const result = myUtil.split("get \"\"");
      expect(result).to.deep.equal(['get', ""]);
    });

    it('test quoted key', function () {
      let result = myUtil.split('set "key" value');
      expect(result, 'extract key with quotes no space').to.deep.equal(['set', 'key', 'value']);

      result = myUtil.split('set "key b" value');
      expect(result, 'extract key with quotes and space').to.deep.equal(['set', 'key b', 'value']);
    });

    it('test backslash ignores next character', function () {
      const result = myUtil.split('set "key\\ name" value');
      expect(result).to.deep.equal(['set', 'key name', 'value']);
    });

    it('test handles single ticks', function () {
      let result = myUtil.split("set 'keyname' value");
      expect(result, 'extract key with quotes no space').to.deep.equal(['set', 'keyname', 'value']);

      result = myUtil.split("set 'keyname b' value");
      expect(result, 'extract key with quotes and space').to.deep.equal(['set', 'keyname b', 'value']);
    });

    it('test ignores unterminated strings', function () {
      let result = myUtil.split('set "keyname value');
      expect(result, 'ignores unterminated double ticks').to.deep.equal(['set']);

      result = myUtil.split("set 'keyname value");
      expect(result, 'ignores unterminated single ticks').to.deep.equal(['set']);
    });
  });

  describe('Test distinct function', function() {
  });

  describe('Test decodeHTMLEntities function', function() {
  });

  describe('Test encodeHTMLEntities function', function() {
  });

  describe('Redis stream replies', function() {
    it('keeps stream IDs and field values as strings for both APIs', function() {
      // Use the transformer registered by lib/util without a network connection.
      const range = new Command('xrange', ['events', '-', '+'], {replyEncoding: 'utf8'});
      // A stream field can contain an integer beyond JavaScript's safe range.
      const reply = [[Buffer.from('123-0'), [Buffer.from('count'), Buffer.from('9007199254740993')]]];
      expect(range.transformReply(reply)).to.deep.equal([
        {id: '123-0', data: {count: '9007199254740993'}}
      ]);
    });

    it('keeps the empty stream reply as a list', function() {
      // An empty reverse range still returns a list to the API.
      const reverseRange = new Command('xrevrange', ['events', '+', '-']);
      expect(reverseRange.transformReply([])).to.deep.equal([]);
    });
  });

  describe('Test hasDeprecatedConfig function', function() {
  });

  describe('Test getDeprecatedConfig function', function() {
  });

  describe('Test getDeprecatedConfigPath function', function() {
  });

  describe('Test deleteDeprecatedConfig function', function() {
  });

  describe('Test migrateDeprecatedConfig function', function() {
  });

  describe('Test containsConnection function', function() {
  });

  describe('Test findConnection function', function() {
  });

  describe('Test replaceConnection function', function() {
  });

  describe('Test saveConnections function', function() {
  });

  describe('Test convertConnectionInfoForUI function', function() {
  });

  describe('Test saveLocalConfig function', function() {
  });

  describe('Test deleteConfig function', function() {
  });

  describe('Test validateConfig function', function() {
  });

  describe('Test getRedisSentinelGroupName function', function() {
  });

  describe('Test parseRedisSentinel function', function() {
  });
});
