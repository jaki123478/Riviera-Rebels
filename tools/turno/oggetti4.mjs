// Quarta tornata: parchi, spiaggia e porto, una parte alla volta con le misure. [richiesta, pezzi, riquadro]
export const QUARTI={
 altalena:[
  ["for x of -1.5, 1.5: one asta of verde radius 0.045 from [x,0,-0.8] to [x,2.3,0], and for x of -1.5, 1.5: one asta of verde radius 0.045 from [x,0,0.8] to [x,2.3,0]",4,[-1.6,1.6,-.05,2.4,-.9,.9]],
  ["one asta of verde radius 0.05 from [-1.6,2.3,0] to [1.6,2.3,0]",1,[-1.7,1.7,2.2,2.4,-.1,.1]],
  ["for x of -0.95, -0.5, 0.5, 0.95: one asta of inox radius 0.008 from [x,0.5,0] to [x,2.27,0]",4,[-1,1,.45,2.3,-.05,.05]],
  ["for x of -0.725, 0.725: one rounded box of nero, width 0.5, height 0.04, depth 0.2, radius 0.018, at x, y 0.49, z 0",2,[-1,1,.45,.53,-.12,.12]],
  ["for x of -1.5, 1.5: one asta of verde radius 0.025 from [x,0.75,-0.54] to [x,0.75,0.54]",2,[-1.6,1.6,.7,.8,-.6,.6]]],
 scivolo:[
  ["for x of -0.28, 0.28: one asta of verde radius 0.03 from [x,0,1.25] to [x,2.3,0.65], and for x of -0.28, 0.28: one asta of verde radius 0.03 from [x,0,0.25] to [x,1.5,0.25]",4,[-.35,.35,-.05,2.35,.2,1.3]],
  ["for y of 0.3, 0.6, 0.9, 1.2: one asta of inox radius 0.018 from [-0.28,y,1.25-y*0.26] to [0.28,y,1.25-y*0.26]",4,[-.32,.32,.25,1.25,.85,1.25]],
  ["one rounded box of rosso, width 0.62, height 0.05, depth 0.62, radius 0.015, at x 0, y 1.5, z 0.52",1,[-.35,.35,1.45,1.55,.2,.85]],
  ["for x of -0.27, 0.27: one asta of blu radius 0.03 from [x,1.62,0.2] to [x,0.42,-1.6], and for x of -0.27, 0.27: one asta of blu radius 0.03 from [x,0.42,-1.6] to [x,0.36,-2.1]",4,[-.32,.32,.3,1.68,-2.15,.25]],
  ["for k of -0.2, -0.1, 0, 0.1, 0.2: one asta of inox radius 0.052 from [k,1.5,0.2] to [k,0.32,-1.6], and for k of -0.2, -0.1, 0, 0.1, 0.2: one asta of inox radius 0.052 from [k,0.32,-1.6] to [k,0.28,-2.1]",10,[-.28,.28,.2,1.6,-2.2,.28]]],
 tavolo_picnic:[
  ["for z of -0.3, -0.15, 0, 0.15, 0.3: one rounded box of legno, width 1.8, height 0.04, depth 0.135, radius 0.012, at x 0, y 0.75, z",5,[-.95,.95,.7,.8,-.4,.4]],
  ["for z of -0.78, -0.64, 0.64, 0.78: one rounded box of legno, width 1.8, height 0.04, depth 0.13, radius 0.012, at x 0, y 0.45, z",4,[-.95,.95,.4,.5,-.88,.88]],
  ["for x of -0.65, 0.65: one asta of legno radius 0.035 from [x,0,-0.72] to [x,0.72,-0.2], and for x of -0.65, 0.65: one asta of legno radius 0.035 from [x,0,0.72] to [x,0.72,0.2]",4,[-.72,.72,-.05,.78,-.78,.78]],
  ["for x of -0.65, 0.65: one asta of legno radius 0.032 from [x,0.41,-0.82] to [x,0.41,0.82]",2,[-.72,.72,.36,.46,-.88,.88]]],
 doccia_spiaggia:[
  ["one rounded box of legno, width 1, height 0.08, depth 1, radius 0.02, at x 0, y 0.04, z 0, and one vertical cylinder of inox, radius 0.05, height 2.2, at x 0, y 1.18, z 0.35",2,[-.55,.55,0,2.35,-.55,.55]],
  ["one tubo of inox radius 0.022 through [0,2.2,0.35],[0,2.42,0.3],[0,2.45,0.1],[0,2.36,-0.02], and one vertical cylinder of inox, radius 0.1, height 0.025, at x 0, y 2.34, z -0.03",2,[-.12,.12,2.1,2.5,-.15,.42]],
  ["one sphere of inox, radius 0.04, at x 0, y 1.15, z 0.29, and one tubo of inox radius 0.014 through [0,0.75,0.3],[0,0.78,0.2],[0,0.7,0.16], and one rounded box of bianco, width 0.2, height 0.28, depth 0.012, radius 0.004, at x 0, y 1.55, z 0.293",3,[-.14,.14,.6,1.75,.1,.36]]],
 salvagente:[
  ["one rounded box of bianco, width 0.12, height 1.7, depth 0.06, radius 0.02, at x 0, y 0.85, z 0.05, and one rounded box of rosso, width 0.8, height 0.9, depth 0.03, radius 0.02, at x 0, y 1.35, z 0",2,[-.45,.45,-.02,1.85,-.05,.1]],
  ["one standing anello of rosso, radius 0.29, thickness 0.06, at x 0, y 1.32, z -0.06",1,[-.38,.38,.95,1.7,-.14,.02]],
  ["for a of 0.785, 2.356, 3.927, 5.498: one sphere of bianco, radius 0.07, at x cos(a)*0.29, y 1.32+sin(a)*0.29, z -0.06",4,[-.38,.38,.95,1.7,-.15,.03]],
  ["one rounded box of bianco, width 0.6, height 0.12, depth 0.012, radius 0.004, at x 0, y 1.72, z -0.018",1,[-.34,.34,1.6,1.82,-.04,0]]],
 bitta:[
  ["one tornito of ghisa with points [0,0],[0.24,0],[0.24,0.04],[0.12,0.08],[0.1,0.3],[0.15,0.38],[0.17,0.44],[0.12,0.5],[0,0.52] at x 0, y 0, z 0",1,[-.28,.28,-.02,.56,-.28,.28]],
  ["for a of 0.785, 2.356, 3.927, 5.498: one vertical cylinder of acciaio, radius 0.022, height 0.03, at x cos(a)*0.2, y 0.05, z sin(a)*0.2",4,[-.25,.25,.02,.09,-.25,.25]],
  ["for y of 0.12, 0.165, 0.21: one flat anello of tela, radius 0.125, thickness 0.022, at x 0, y, z 0",3,[-.17,.17,.08,.25,-.17,.17]]],
 canoa:[
  ["one rounded box of blu, width 0.62, height 0.26, depth 2.2, radius 0.12, at x 0, y 0.08, z 0",1,[-.35,.35,-.1,.25,-1.15,1.15]],
  ["for s of -1, 1: one asta of blu radius 0.1 from [0,0.1,s*1] to [0,0.2,s*1.75], and for s of -1, 1: one sphere of blu, radius 0.1, at x 0, y 0.2, z s*1.75",4,[-.15,.15,-.05,.35,-1.9,1.9]],
  ["for z of -0.45, 0.55: one rounded box of nero, width 0.42, height 0.05, depth 0.4, radius 0.02, at x 0, y 0.215, z, and for z of -0.24, 0.76: one rounded box of nero, width 0.4, height 0.3, depth 0.04, radius 0.018, at x 0, y 0.36, z",4,[-.25,.25,.15,.55,-.7,.82]],
  ["one asta of nero radius 0.015 from [-1,0.32,0] to [1,0.32,0], and for s of -1, 1: one rounded box of rosso, width 0.42, height 0.02, depth 0.17, radius 0.008, at x s*1.12, y 0.32, z 0",3,[-1.4,1.4,.28,.36,-.12,.12]]],
 cancelletto:[
  ["for x of -0.95, 0.95: one rounded box of pietra, width 0.34, height 2, depth 0.34, radius 0.02, at x, y 1, z 0, and for x of -0.95, 0.95: one rounded box of pietra, width 0.42, height 0.08, depth 0.42, radius 0.015, at x, y 2.04, z 0",4,[-1.2,1.2,-.02,2.1,-.24,.24]],
  ["for x of -0.95, 0.95: one sphere of pietra, radius 0.14, at x, y 2.2, z 0",2,[-1.12,1.12,2,2.38,-.16,.16]],
  ["for y of 0.14, 1.05, 1.7: one rounded box of nero, width 1.5, height 0.045, depth 0.035, radius 0.01, at x 0, y, z 0",3,[-.78,.78,.1,1.75,-.04,.04]],
  ["for x of -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6: one asta of nero radius 0.012 from [x,0.1,0] to [x,1.9,0]",7,[-.7,.7,.05,1.95,-.03,.03]],
  ["for x of -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6: one sphere of ottone, radius 0.025, at x, y 1.92, z 0",7,[-.7,.7,1.85,1.98,-.04,.04]]]
}
