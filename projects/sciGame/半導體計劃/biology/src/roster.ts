import games from './games.json'
import A02 from './games/A02'
import A15 from './games/A15'
import B14 from './games/B14'
import type { ComponentType } from 'react'

export { games }
export const gameComponents:Record<string,ComponentType> = {A02,A15,B14}
export const extraStyle = ''
