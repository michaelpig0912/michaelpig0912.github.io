// The portal's single-file build replaces this resolver with its embedded resources.
export const resource = path => new URL(path, import.meta.url).href
