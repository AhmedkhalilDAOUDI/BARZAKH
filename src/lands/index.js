// How each place looks: { level, back, skin }. Rules and layouts live in maps.js.
import { paintLevel, paintBackdrops } from '../world.js';
import * as atlas from './atlas.js';
import * as desert from './desert.js';
import * as tangier from './tangier.js';

export const LANDS = { casa: { level: paintLevel, back: paintBackdrops }, atlas, desert, tangier };
