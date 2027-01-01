// The same classroom runs at the root, in a Pages subdirectory or as an inline offline document.
type Packaged = { assets: Record<string, string>; route?: string }
const packaged =
  typeof window === 'undefined'
    ? undefined
    : (window as Window & { __ISLAND_BUNDLE__?: Packaged }).__ISLAND_BUNDLE__
export const frame =
  typeof window !== 'undefined' && window.frameElement?.hasAttribute('data-science')
    ? window.frameElement
    : undefined
export function informParent(slot: string) {
  frame?.dispatchEvent(new CustomEvent('island-page', { detail: { slot } }))
}
export const portable = !!packaged
export const hashRoutes = portable || import.meta.env?.BASE_URL === './'
export const initialRoute =
  packaged?.route?.startsWith('/') && !packaged.route.startsWith('//') ? packaged.route : '/'
export const asset = (path: string) =>
  packaged?.assets[path.replace('-min.webp', '.webp')] ?? (hashRoutes ? '.' + path : path)
export const hrefFor = (path: string) => (hashRoutes ? '#' + path : path)
export const shareURL = (path: string) =>
  new URL(
    hrefFor(path),
    portable ? 'https://michaelpig0912.github.io/sideProject/sciGame/science/' : location.href,
  ).href
