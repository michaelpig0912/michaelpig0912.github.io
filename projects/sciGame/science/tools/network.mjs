import { isIPv4 } from 'node:net'
const privateAddress = (addr) => isIPv4(addr) && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(addr)
const binary = (addr) => addr.split('.').reduce((n, p) => n * 256 + Number(p), 0)
export function chooseInterface(all, wanted) {
  const eligible = Object.entries(all)
    .filter(([key]) =>
      /^(?:en\d+|eth\d+|enp[\w-]+|wlan\d+|wl[\w-]+|Wi-Fi|Ethernet|乙太網路)(?: \d+)?$/i.test(key),
    )
    .flatMap(([name, items]) => (items || []).map((ip) => ({ ...ip, name })))
    .filter(
      (i) =>
        !i.internal &&
        i.family === 'IPv4' &&
        privateAddress(i.address) &&
        isIPv4(i.netmask) &&
        i.netmask !== '0.0.0.0',
    )
  if (wanted) return eligible.find((i) => i.address === wanted)
  return eligible.find((i) => i.name === 'en0') || eligible[0]
}
export function sameNetwork(ip, remote) {
  if (
    !privateAddress(remote) ||
    !privateAddress(ip.address) ||
    !isIPv4(ip.netmask) ||
    ip.netmask === '0.0.0.0'
  )
    return false
  const mask = binary(ip.netmask)
  return (binary(remote) & mask) === (binary(ip.address) & mask)
}
