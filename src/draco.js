// Un solo caricatore GLB con decodificatore Draco incorporato (il gioco è un file unico, senza rete)
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import dracoJs from 'three/examples/jsm/libs/draco/gltf/draco_decoder.js'
const draco=new DRACOLoader();draco.setDecoderConfig({type:'js'});draco._loadLibrary=()=>Promise.resolve(dracoJs)
export const glb=new GLTFLoader().setDRACOLoader(draco)
