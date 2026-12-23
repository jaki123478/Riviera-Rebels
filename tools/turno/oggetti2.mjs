// Seconda tornata di oggetti da strada, una parte alla volta con le misure: usati da parti.mjs. [richiesta, pezzi, riquadro]
export const SECONDI={
 bici:[
  ["for x of -0.52, 0.52: one standing anello of gomma, radius 0.33, thickness 0.02, at x, y 0.35, z 0",2,[-.9,.9,-.01,.71,-.03,.03]],
  ["for x of -0.52, 0.52: one standing anello of inox, radius 0.305, thickness 0.011, at x, y 0.35, z 0",2,[-.85,.85,.02,.68,-.02,.02]],
  ["for x of -0.52, 0.52, and for i from 0 to 11: one asta of inox radius 0.002 from [x,0.35,0] to [x+0.3*cos(i*PI/6),0.35+0.3*sin(i*PI/6),0]",24,[-.84,.84,.04,.66,-.01,.01]],
  ["for x of -0.52, 0.52: one cylinder of acciaio lying along z, radius 0.026, height 0.1, at x, y 0.35, z 0",2,[-.56,.56,.31,.39,-.06,.06]],
  ["for [a,b] of [[-0.52,0.35],[-0.12,0.31]], [[-0.12,0.31],[-0.21,0.84]], [[-0.12,0.31],[0.37,0.74]], [[-0.19,0.72],[0.36,0.8]], [[-0.52,0.35],[-0.19,0.74]]: one asta of verde radius 0.016 from [a[0],a[1],0] to [b[0],b[1],0]",5,[-.55,.4,.28,.87,-.03,.03]],
  ["a tubo of verde radius 0.015 through [0.35,0.88,0],[0.39,0.68,0],[0.45,0.5,0],[0.52,0.35,0], and an asta of inox radius 0.013 from [0.35,0.88,0] to [0.33,1,0]",2,[.3,.55,.32,1.02,-.03,.03]],
  ["a tubo of inox radius 0.011 through [0.16,1.0,-0.29],[0.3,1.02,-0.2],[0.33,1,0],[0.3,1.02,0.2],[0.16,1.0,0.29]",1,[.14,.36,.97,1.05,-.31,.31]],
  ["one rounded box of nero, width 0.26, height 0.06, depth 0.15, radius 0.025, at x -0.23, y 0.95, z 0, and one asta of inox radius 0.013 from [-0.21,0.84,0] to [-0.22,0.93,0]",2,[-.37,-.08,.82,.99,-.09,.09]],
  ["one cylinder of acciaio lying along z, radius 0.085, height 0.01, at x -0.12, y 0.31, z 0.045, and one asta of acciaio radius 0.01 from [-0.12,0.31,0.06] to [0.02,0.22,0.06], and one rounded box of gomma, width 0.09, height 0.022, depth 0.07, radius 0.008, at x 0.02, y 0.22, z 0.1",3,[-.22,.08,.2,.41,.03,.15]],
  ["one rounded box of nero, width 0.36, height 0.014, depth 0.13, radius 0.006, at x -0.52, y 0.75, z 0, and one asta of nero radius 0.007 from [-0.52,0.36,0.06] to [-0.56,0.75,0.06], and one asta of acciaio radius 0.008 from [-0.3,0.33,0.04] to [-0.36,0.01,0.17]",3,[-.72,-.27,-.01,.77,-.08,.19]]],
 monopattino:[
  ["for x of -0.46, 0.46: one cylinder of gomma lying along z, radius 0.11, height 0.045, at x, y 0.11, z 0, and for x of -0.46, 0.46: one cylinder of acciaio lying along z, radius 0.06, height 0.055, at x, y 0.11, z 0",4,[-.58,.58,-.01,.23,-.04,.04]],
  ["one rounded box of nero, width 0.62, height 0.05, depth 0.17, radius 0.02, at x -0.05, y 0.15, z 0, and one rounded box of gomma, width 0.5, height 0.01, depth 0.14, radius 0.004, at x -0.05, y 0.18, z 0",2,[-.38,.28,.11,.2,-.1,.1]],
  ["one asta of nero radius 0.026 from [0.24,0.16,0] to [0.42,0.34,0], and one asta of nero radius 0.022 from [0.46,0.2,0] to [0.36,1.12,0]",2,[.2,.5,.12,1.15,-.04,.04]],
  ["one asta of nero radius 0.014 from [0.36,1.12,-0.25] to [0.36,1.12,0.25], and for z of -0.21, 0.21: one cylinder of gomma lying along z, radius 0.019, height 0.11, at x 0.36, y 1.12, z",3,[.32,.4,1.08,1.16,-.28,.28]],
  ["one rounded box of verde, width 0.012, height 0.36, depth 0.07, radius 0.004, at x 0.38, y 0.72, z 0.03, and one rounded box of luce, width 0.04, height 0.05, depth 0.05, radius 0.012, at x 0.41, y 1.02, z 0",2,[.36,.45,.52,1.06,-.04,.08]],
  ["one rounded box of nero, width 0.2, height 0.014, depth 0.07, radius 0.006, at x -0.46, y 0.24, z 0, and one rounded box of rosso, width 0.02, height 0.03, depth 0.05, radius 0.006, at x -0.57, y 0.24, z 0, and one asta of acciaio radius 0.009 from [-0.1,0.13,0.05] to [-0.14,0.01,0.17]",3,[-.6,-.08,-.01,.27,-.05,.19]]],
 cabina_telefono:[
  ["for x of -0.45, 0.45, and for z of -0.45, 0.45: one rounded box of rosso, width 0.07, height 2.3, depth 0.07, radius 0.012, at x, y 1.18, z",4,[-.5,.5,.01,2.35,-.5,.5]],
  ["one rounded box of ghisa, width 1.02, height 0.06, depth 1.02, radius 0.015, at x 0, y 0.03, z 0, and one rounded box of rosso, width 1.04, height 0.22, depth 1.04, radius 0.03, at x 0, y 2.36, z 0, and one rounded box of nero, width 0.94, height 0.06, depth 0.94, radius 0.025, at x 0, y 2.5, z 0",3,[-.53,.53,-.01,2.54,-.53,.53]],
  ["for x of -0.45, 0.45: one rounded box of vetro, width 0.01, height 1.96, depth 0.83, radius 0.003, at x, y 1.24, z 0, and one rounded box of vetro, width 0.83, height 1.96, depth 0.01, radius 0.003, at x 0, y 1.24, z -0.45",3,[-.46,.46,.25,2.23,-.46,.42]],
  ["for x of -0.45, 0.45, and for y of 0.22, 0.75, 1.24, 1.73: one rounded box of rosso, width 0.03, height 0.035, depth 0.84, radius 0.006, at x, y, z 0",8,[-.47,.47,.19,1.76,-.43,.43]],
  ["for y of 0.22, 0.75, 1.24, 1.73: one rounded box of rosso, width 0.84, height 0.035, depth 0.03, radius 0.006, at x 0, y, z -0.45",4,[-.43,.43,.19,1.76,-.47,-.43]],
  ["for z of -0.53, 0.53: one rounded box of luce, width 0.72, height 0.13, depth 0.012, radius 0.004, at x 0, y 2.36, z",2,[-.38,.38,2.28,2.44,-.55,.55]],
  ["one rounded box of acciaio, width 0.3, height 0.46, depth 0.14, radius 0.02, at x 0.05, y 1.36, z -0.36, and one rounded box of nero, width 0.13, height 0.09, depth 0.01, radius 0.003, at x 0.09, y 1.5, z -0.285, and one rounded box of plastica, width 0.42, height 0.03, depth 0.24, radius 0.01, at x 0.02, y 1.02, z -0.31",3,[-.21,.25,.99,1.61,-.45,-.17]],
  ["for i from 0 to 2, and for j from 0 to 3: one rounded box of inox, width 0.024, height 0.02, depth 0.012, radius 0.004, at x 0.05+i*0.036, y 1.39-j*0.032, z -0.284",12,[.03,.14,1.27,1.41,-.3,-.27]],
  ["one rounded box of nero, width 0.045, height 0.22, depth 0.05, radius 0.018, at x -0.05, y 1.44, z -0.265, and one tubo of inox radius 0.006 through [-0.05,1.33,-0.26],[-0.06,1.12,-0.2],[0.02,1.08,-0.2],[0.03,1.2,-0.29]",2,[-.09,.05,1.06,1.56,-.31,-.18]]],
 pannello_mappa:[
  ["for x of -0.62, 0.62: one vertical cylinder of ghisa, radius 0.04, height 2.15, at x, y 1.075, z 0, and for x of -0.62, 0.62: one sphere of ottone, radius 0.055, at x, y 2.18, z 0",4,[-.69,.69,-.01,2.25,-.07,.07]],
  ["for x of -0.62, 0.62: one tornito of ghisa with profile [[0.1,0],[0.1,0.05],[0.06,0.1],[0.055,0.3],[0.04,0.34]] at x, 0, 0",2,[-.73,.73,-.01,.36,-.11,.11]],
  ["one rounded box of verde, width 1.2, height 0.95, depth 0.06, radius 0.015, at x 0, y 1.45, z 0, and for z of -0.034, 0.034: one rounded box of carta, width 1.08, height 0.8, depth 0.008, radius 0.003, at x 0, y 1.42, z",3,[-.61,.61,.96,1.94,-.05,.05]],
  ["for z of -0.04, 0.04: one rounded box of blu, width 0.42, height 0.5, depth 0.004, radius 0.001, at x 0.28, y 1.34, z, and for z of -0.04, 0.04: one rounded box of verde, width 0.3, height 0.12, depth 0.004, radius 0.001, at x -0.3, y 1.5, z, and for z of -0.041, 0.041: one rounded box of rosso, width 0.05, height 0.05, depth 0.004, radius 0.001, at x -0.08, y 1.36, z",6,[-.46,.5,1.08,1.6,-.05,.05]],
  ["for y of 0.94, 1.96: one asta of ghisa radius 0.018 from [-0.62,y,0] to [0.62,y,0], and one rounded box of verde, width 0.7, height 0.14, depth 0.05, radius 0.02, at x 0, y 2.06, z 0",3,[-.65,.65,.91,2.15,-.04,.04]]],
 cassetta_posta:[
  ["one vertical cylinder of ghisa, radius 0.035, height 0.8, at x 0, y 0.4, z 0, and one vertical cylinder of ghisa, radius 0.13, height 0.03, at x 0, y 0.015, z 0",2,[-.14,.14,-.01,.82,-.14,.14]],
  ["one rounded box of rosso, width 0.44, height 0.62, depth 0.3, radius 0.03, at x 0, y 1.1, z 0, and one rounded box of rosso, width 0.48, height 0.06, depth 0.36, radius 0.025, at x 0, y 1.43, z 0.01",2,[-.25,.25,.78,1.48,-.18,.2]],
  ["for x of -0.105, 0.105: one rounded box of nero, width 0.17, height 0.022, depth 0.012, radius 0.004, at x, y 1.31, z 0.151",2,[-.2,.2,1.29,1.33,.14,.16]],
  ["for x of -0.105, 0.105: one rounded box of carta, width 0.15, height 0.1, depth 0.008, radius 0.003, at x, y 1.2, z 0.151",2,[-.19,.19,1.14,1.26,.14,.16]],
  ["one rounded box of rosso, width 0.36, height 0.26, depth 0.012, radius 0.005, at x 0, y 0.98, z 0.152, and one vertical cylinder of ottone, radius 0.012, height 0.03, at x 0.14, y 1, z 0.165",2,[-.19,.19,.84,1.12,.14,.19]]],
 idrante:[
  ["one tornito of rosso with profile [[0.17,0],[0.17,0.04],[0.11,0.06],[0.105,0.52],[0.13,0.54],[0.13,0.58],[0.11,0.6],[0.09,0.68],[0.03,0.73],[0.001,0.74]] at 0, 0, 0",1,[-.18,.18,-.01,.75,-.18,.18]],
  ["one cylinder of rosso lying along x, radius 0.055, height 0.36, at x 0, y 0.42, z 0, and one cylinder of rosso lying along z, radius 0.07, height 0.16, at x 0, y 0.36, z 0.1",2,[-.19,.19,.28,.48,-.06,.19]],
  ["for x of -0.19, 0.19: one cylinder of acciaio lying along x, radius 0.065, height 0.05, at x, y 0.42, z 0, and one cylinder of acciaio lying along z, radius 0.082, height 0.05, at x 0, y 0.36, z 0.195",3,[-.23,.23,.27,.5,-.07,.23]],
  ["for i from 0 to 7: one vertical cylinder of acciaio, radius 0.012, height 0.03, at x 0.145*cos(i*PI/4), y 0.05, z 0.145*sin(i*PI/4)",8,[-.17,.17,.02,.08,-.17,.17]],
  ["one vertical cylinder of ottone, radius 0.025, height 0.05, at x 0, y 0.76, z 0",1,[-.03,.03,.72,.8,-.03,.03]]],
 telescopio:[
  ["one tornito of ghisa with profile [[0.2,0],[0.2,0.04],[0.09,0.09],[0.055,0.2],[0.05,1.05],[0.08,1.1],[0.001,1.12]] at 0, 0, 0",1,[-.21,.21,-.01,1.13,-.21,.21]],
  ["for x of -0.085, 0.085: one asta of blu radius 0.06 from [x,1.3,-0.2] to [x,1.36,0.24]",2,[-.16,.16,1.22,1.44,-.24,.28]],
  ["for x of -0.085, 0.085: one asta of nero radius 0.035 from [x,1.29,-0.3] to [x,1.3,-0.19], and for x of -0.085, 0.085: one asta of ottone radius 0.066 from [x,1.362,0.24] to [x,1.367,0.28]",4,[-.17,.17,1.24,1.45,-.33,.31]],
  ["one rounded box of blu, width 0.14, height 0.2, depth 0.16, radius 0.03, at x 0, y 1.2, z 0, and one rounded box of inox, width 0.07, height 0.1, depth 0.012, radius 0.004, at x 0, y 1.19, z -0.082",2,[-.08,.08,1.09,1.31,-.1,.09]],
  ["one tubo of acciaio radius 0.012 through [-0.17,1.24,-0.05],[-0.2,1.1,-0.16],[0,1.04,-0.22],[0.2,1.1,-0.16],[0.17,1.24,-0.05]",1,[-.23,.23,1.01,1.27,-.25,-.03]]]
}
