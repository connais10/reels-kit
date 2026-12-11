// Your brand, in one place. Every scene, caption and transition reads its colours and fonts from here, so swapping
// these values rebrands the whole kit. The defaults are a neutral placeholder palette: replace them with yours.
//   accent      main brand colour: highlight chips, lit step cards, the transition cells, the 'brand' ground
//   accent2     a lighter tint of accent, used on dark grounds
//   accentSoft  a pale tint of accent, for hidden or settled items on light grounds
//   highlight   the contrast colour used on top of the accent ground (accent words, the newest list bullet)
//   paper/ink   the light and dark grounds; ink2 is a raised card on ink; muted is secondary text
// Fonts: any Google Font works (import its loader from @remotion/google-fonts/<Name>). `sora` is the headline face,
// `manrope` the text face; the names are kept so the scenes don't change, so point them at your own fonts.
import {loadFont as loadHead} from '@remotion/google-fonts/Sora';
import {loadFont as loadText} from '@remotion/google-fonts/Manrope';
export const sora = loadHead('normal', {weights: ['300', '400', '600', '700', '800'], subsets: ['latin']}).fontFamily;
export const manrope = loadText('normal', {weights: ['500', '600', '700', '800'], subsets: ['latin']}).fontFamily;
export const c = {accent: '#0F8B7A', accent2: '#4FC2B0', accentSoft: '#BFE3DC', highlight: '#F2C14E', warm: '#E07A5F',
  paper: '#F5F3EE', ink: '#1B1F24', ink2: '#2A3038', white: '#FFFFFF', muted: '#646B73'};
// Captions: 'lowercase' (the default look) or 'none' to keep the words as spoken, in sentence case.
export const captionCase: 'lowercase' | 'none' = 'lowercase';
export const W = 1080, H = 1920, FPS = 30;
