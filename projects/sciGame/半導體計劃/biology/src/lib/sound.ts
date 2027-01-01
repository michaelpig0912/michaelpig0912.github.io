type Sound = (name: string) => void
let play: Sound | undefined
export function bindSound(fx?: Sound) { play = fx }
export function chime(kind = 'tap') { play?.(kind === 'shot' ? 'toggle' : kind) }
