import type games from '../games.json'
export type Game = (typeof games)[number]
export type Mission = Game['missions'][number]
