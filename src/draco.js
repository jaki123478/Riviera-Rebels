// Un solo caricatore GLB con decodificatore Draco incorporato (il gioco è un file unico, senza rete)
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import dracoJs from 'three/examples/jsm/libs/draco/gltf/draco_decoder.js'
import {conByte} from './sonno.js'
const draco=new DRACOLoader();draco.setDecoderConfig({type:'js'});draco._loadLibrary=()=>Promise.resolve(dracoJs)
export const glb=conByte(new GLTFLoader().setDRACOLoader(draco))
/** finiti i modelli, i lavoratori si spengono e liberano la loro memoria; al prossimo modello ripartono da soli */
export const riposaDraco=()=>{if(!draco.workerPool.length||draco.workerPool.some(w=>w._taskLoad>0))return false;draco.dispose();draco.decoderPending=null;draco.workerSourceURL='';return true}

// ogni lavoratore tiene per sé anche centinaia di MB: due secondi senza lavoro e si spegne
{const fine=draco._releaseTask.bind(draco);let t=0;draco._releaseTask=(w,id)=>{fine(w,id);clearTimeout(t);t=setTimeout(function via(){if(draco.workerPool.some(q=>q._taskLoad>0))t=setTimeout(via,1000);else riposaDraco()},2000)}}
