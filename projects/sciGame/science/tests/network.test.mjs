import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chooseInterface, sameNetwork } from '../tools/network.mjs'
test('教室模式只挑私人 IPv4 網卡，排除 VPN 和不在同網段的裝置', () => {
  const stub = (address) => ({ address, netmask: '255.255.255.0', internal: false, family: 'IPv4' })
  const gateway = stub('192.168.22.3')
  const all = {
    lo0: [stub('127.0.0.1')],
    utun3: [stub('10.33.1.8')],
    en1: [stub('172.18.88.7')],
    en0: [gateway],
  }
  assert.equal(chooseInterface(all).address, gateway.address)
  assert.equal(chooseInterface(all, '172.18.88.7').name, 'en1')
  assert.equal(chooseInterface(all, '10.33.1.8'), undefined)
  assert.equal(chooseInterface({ en0: [stub('203.0.113.1')] }), undefined)
  assert.ok(sameNetwork(gateway, '192.168.22.7'))
  for (const r of ['192.168.12.7', '127.0.0.1', '10.1.1.8', '192.168.22.286', '::1', '203.0.113.22', ''])
    assert.ok(!sameNetwork(gateway, r))
})
