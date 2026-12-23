// Terza tornata: oggetti per chi nuota (mare e piscine), una parte alla volta con le misure. [richiesta, pezzi, riquadro]
const H=[.35,.7,1.05,1.4,1.75,2.1]
export const TERZI={
 torretta_bagnino:[
  ["for x of -0.75, 0.75: one asta of bianco radius 0.045 from [x,0,0.75] to [x*0.8,2.2,0.5], and for x of -0.75, 0.75: one asta of bianco radius 0.045 from [x,0,-0.75] to [x*0.8,2.2,-0.5]",4,[-.85,.85,-.05,2.25,-.85,.85]],
  ["one rounded box of legno, width 1.5, height 0.07, depth 1.25, radius 0.02, at x 0, y 2.22, z 0, and for z of -0.7, 0.7: one asta of bianco radius 0.03 from [-0.7,1.1,z] to [0.7,1.1,z]",3,[-.8,.8,1.05,2.28,-.75,.75]],
  ["for y of 0.35, 0.7, 1.05, 1.4, 1.75, 2.1: one asta of legno radius 0.022 from [-0.28,y,0.92-y*0.14] to [0.28,y,0.92-y*0.14]",6,[-.32,.32,.3,2.15,.55,.95]],
  ["for x of -0.3, 0.3: one asta of bianco radius 0.026 from [x,0,0.93] to [x,2.4,0.58]",2,[-.35,.35,-.05,2.45,.5,1]],
  ["one rounded box of rosso, width 0.62, height 0.06, depth 0.5, radius 0.025, at x 0, y 2.68, z -0.1, and one rounded box of rosso, width 0.62, height 0.62, depth 0.05, radius 0.02, at x 0, y 3, z -0.36, and for x of -0.27, 0.27: one asta of bianco radius 0.022 from [x,2.25,-0.1] to [x,2.66,-0.1]",4,[-.35,.35,2.2,3.35,-.42,.2]],
  ["for x of -0.72, 0.72: one asta of bianco radius 0.02 from [x,2.25,-0.58] to [x,3,-0.58], and one asta of bianco radius 0.02 from [-0.72,3,-0.58] to [0.72,3,-0.58]",3,[-.76,.76,2.2,3.05,-.62,-.54]],
  ["one asta of inox radius 0.022 from [0.66,2.25,0.5] to [0.66,4.3,0.5], and one rounded box of rosso, width 0.02, height 0.4, depth 0.6, radius 0.006, at x 0.66, y 4.05, z 0.2",2,[.6,.72,2.2,4.35,-.12,.55]],
  ["one standing anello of rosso, radius 0.3, thickness 0.055, at x 0, y 1.62, z -0.78, and one standing anello of bianco, radius 0.3, thickness 0.03, at x 0, y 1.62, z -0.815",2,[-.4,.4,1.2,2.05,-.9,-.7]]],
 scaletta_piscina:[
  ["for x of -0.25, 0.25: one tubo of inox radius 0.021 through [x,0.02,-0.55],[x,0.62,-0.5],[x,0.82,-0.25],[x,0.62,0.02],[x,0,0.06],[x,-1.3,0.06]",2,[-.3,.3,-1.35,.88,-.6,.12]],
  ["for y of -0.25, -0.55, -0.85, -1.15: one rounded box of inox, width 0.5, height 0.03, depth 0.09, radius 0.01, at x 0, y, z 0.06",4,[-.28,.28,-1.2,-.2,0,.13]],
  ["for x of -0.25, 0.25: one vertical cylinder of acciaio, radius 0.045, height 0.02, at x, y 0.01, z -0.55, and for x of -0.25, 0.25, and for y of -0.35, -1.05: one rounded box of gomma, width 0.05, height 0.05, depth 0.06, radius 0.012, at x, y, z 0.005",6,[-.32,.32,-1.12,.04,-.62,.05]]],
 boa:[
  ["one tornito of rosso with points [0,-0.35],[0.3,-0.25],[0.42,0],[0.4,0.18],[0.22,0.32],[0.12,0.7],[0.09,1.02],[0,1.05] at x 0, y 0, z 0",1,[-.45,.45,-.4,1.1,-.45,.45]],
  ["one flat anello of bianco, radius 0.41, thickness 0.03, at x 0, y 0.1, z 0, and one flat anello of nero, radius 0.42, thickness 0.02, at x 0, y 0, z 0",2,[-.48,.48,-.05,.15,-.48,.48]],
  ["one vertical cylinder of ghisa, radius 0.05, height 0.1, at x 0, y 1.09, z 0, and one sphere of luce, radius 0.06, at x 0, y 1.18, z 0, and one standing anello of inox, radius 0.07, thickness 0.012, at x 0, y 0.36, z 0.24",3,[-.12,.12,.25,1.26,-.1,.3]]],
 pedalo:[
  ["for x of -0.62, 0.62: one rounded box of bianco, width 0.5, height 0.38, depth 3.4, radius 0.16, at x, y 0.1, z 0",2,[-.9,.9,-.12,.32,-1.75,1.75]],
  ["for x of -0.62, 0.62: one rounded box of blu, width 0.51, height 0.06, depth 3.3, radius 0.02, at x, y 0.16, z 0, and one rounded box of bianco, width 1.5, height 0.07, depth 1.7, radius 0.025, at x 0, y 0.33, z -0.1",3,[-.9,.9,.1,.4,-1.7,1.7]],
  ["for x of -0.34, 0.34: one rounded box of blu, width 0.5, height 0.09, depth 0.5, radius 0.035, at x, y 0.52, z 0.35, and for x of -0.34, 0.34: one rounded box of blu, width 0.5, height 0.5, depth 0.08, radius 0.03, at x, y 0.78, z 0.62",4,[-.62,.62,.45,1.05,.05,.7]],
  ["for x of -0.34, 0.34: one asta of inox radius 0.018 from [x-0.16,0.62,-0.5] to [x+0.16,0.62,-0.5], and for x of -0.34, 0.34: one rounded box of nero, width 0.1, height 0.03, depth 0.12, radius 0.01, at x-0.12, y 0.68, z -0.5, and for x of -0.34, 0.34: one rounded box of nero, width 0.1, height 0.03, depth 0.12, radius 0.01, at x+0.12, y 0.56, z -0.5",6,[-.56,.56,.5,.74,-.6,-.4]],
  ["one asta of inox radius 0.018 from [0,0.36,-0.3] to [0,0.86,-0.1], and one asta of nero radius 0.02 from [-0.1,0.86,-0.1] to [0.1,0.86,-0.1]",2,[-.14,.14,.32,.92,-.34,-.05]],
  ["one tubo of inox radius 0.02 through [-0.75,0.36,0.75],[-0.75,1.5,0.7],[-0.7,1.85,0.4],[-0.7,1.85,-0.8], and one tubo of inox radius 0.02 through [0.75,0.36,0.75],[0.75,1.5,0.7],[0.7,1.85,0.4],[0.7,1.85,-0.8], and one rounded box of tela, width 1.5, height 0.03, depth 1.4, radius 0.012, at x 0, y 1.88, z -0.15",3,[-.8,.8,.3,1.95,-.9,.8]]]
}
