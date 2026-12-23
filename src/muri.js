/** ostacoli scritti con gli angoli: dà la funzione m(x0,x1,z0,z1,chi,livello) */
export const muri=add=>(x0,x1,z0,z1,chi='foot',lv)=>add((x0+x1)/2,(z0+z1)/2,Math.abs(x1-x0)/2,Math.abs(z1-z0)/2,chi,lv)
