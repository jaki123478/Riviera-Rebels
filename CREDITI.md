# Crediti modelli 3D

- This work is based on "(FREE) Porsche 911 Carrera 4S" (https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf) by Karol Miklas (https://sketchfab.com/karolmiklas) licensed under CC-BY-SA-4.0 (http://creativecommons.org/licenses/by-sa/4.0/). Modificato: alleggerito e compresso.
- Dodge Challenger: dal repository github.com/HoanghoDev/3dmodel.
- Ferrari 458 Italia: vicent091036 (Sketchfab), dagli esempi di three.js.
- BMW: modellata in Blender per questo gioco.
- LC-GT3 (`src/assets/cars/lc_gt3.glb`): auto originale del progetto LibreCorsa (https://github.com/librecorsa/librecorsa), licenza AGPL-3.0-or-later. Costruita con `scripts/cars/build_lc_gt3_v2.py` dal commit 0c8c1a1dbcf54fecdc40cc320063a0e1526a0b3b. Modificata il 22/12/2026: pezzi uniti, interni semplificati, texture ridotte e compressione (`tools/lc_gt3_slim.py`); nel gioco cambiano i colori della carrozzeria.

# Licenza

Il codice del gioco (`src/*.js`, `build.mjs`, `tools/`) e l'auto LC-GT3 sono sotto GNU AGPL versione 3 o successiva: testo completo nel file `LICENSE`. Codice sorgente: https://github.com/jaki123478/Riviera-Rebels
Gli altri modelli, immagini e librerie non rientrano in questa licenza: ognuno mantiene la propria, indicata sopra.

# Persone e auto della città (aggiunte il 22/12/2026)

- Passanti e agenti (`src/assets/people/city/`) e protagonisti (`src/assets/people/hero/`): Microsoft Rocketbox Avatar Library (https://github.com/microsoft/Microsoft-Rocketbox), licenza MIT, Copyright (c) 2020 Microsoft. Testo in `src/assets/people/city/LICENSE-Rocketbox.md`. Convertiti con `tools/people_convert.py`: ossa ridotte e rinominate, texture ridotte.
- Auto del traffico (`src/assets/cars/city/`), tutte con licenza CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/), ottenute da Objaverse, alleggerite con `tools/car_convert.py` e in parte ricolorate nel gioco:
  - "(FREE) 1995 Fiat Punto GT" di Karol Miklas — https://sketchfab.com/3d-models/48db6facb4b64e99b60f36b8c01185e1
  - "Fiat Nuova 500F" di freeReef — https://sketchfab.com/3d-models/0d1548037b7641f2b8fb32da8556018e
  - "Renault Logan 2004" di Denis Petrushin — https://sketchfab.com/3d-models/e4f9463f6e004b90bb977d12f6375b9c
  - "BMW E36 M3" di Martin Trafas — https://sketchfab.com/3d-models/762b90efd3dc413cb61c3e3c8097b8ac
  - "BMW M3 E30" di Lexyc16 — https://sketchfab.com/3d-models/81e322dbf656444d861e53e8b402c1db
  - "Mercedes-Benz E-class W124 (unfinished)" di OverLord — https://sketchfab.com/3d-models/4b468dbe4b6d4ca994bc7066b90781e2
  - "Mercedes Benz G-class W263" di Lexyc16 — https://sketchfab.com/3d-models/1a2a52b16cad4e618af347461817895c
  - "Mercedes Benz Sprinter 2006" di Max — https://sketchfab.com/3d-models/f69de1315bb049c8946d57f6006acd73
  - "Audi R8" di jasonjliang — https://sketchfab.com/3d-models/57c798d774004b38a1a08f62f9c76651
  - "2015 Audi Q7" di razor24 — https://sketchfab.com/3d-models/65917c52e0b24f1289126128600ed7aa
  - "Range Rover Evoque" di minghauLoh — https://sketchfab.com/3d-models/e0bb09118ab84fe0a0530bd0df2fd74a
  - "1965 Ford Mustang" di David_Holiday — https://sketchfab.com/3d-models/7e93cc22b96a4788897a513374ef4486

# Auto del negozio e volanti (aggiunte il 22/12/2026)

In `src/assets/cars/shop/`, tutte CC-BY 4.0 (https://creativecommons.org/licenses/by/4.0/), ottenute da Objaverse e modificate con `tools/car_shop.py`: meno poligoni, texture ridotte, ruote e sportello sinistro separati, vernice ricolorabile nel gioco:
  - "Koenigsegg Agera RS" di RongstadJ — https://sketchfab.com/3d-models/a30e098257254fcfa1323f2841e26d13
  - "Lamborghini Aventador LP750-4 SV" di Hari — https://sketchfab.com/3d-models/fec3fec276d240f6b8a660e2a7874435
  - "FREE Lancia Delta HF Integrale evo 2" di TARANTULA — https://sketchfab.com/3d-models/85614131e0dc4613a948472aaa935fc7
  - "Lamborghini Gallardo 2010" di Artem P — https://sketchfab.com/3d-models/ff0eb2242d0e42eb8b7034b4db639e56
  - "Custom 2017 Nissan GTR" di Socksthecat — https://sketchfab.com/3d-models/a79151120b524854a958ce46a3b064a8
  - "BMW M3 Need for speed Most Wanted" di memoov — https://sketchfab.com/3d-models/b6a04764e3ea42cc9021327fdccd45ab
  - "Mazda Miata MX-5 NA" di Lexyc16 — https://sketchfab.com/3d-models/d51fcd44b74f4daf8012c41e0400c041
  - "Honda NSX 1990" di Lexyc16 — https://sketchfab.com/3d-models/1cc15628a00a4739a6b6c01128927c8d
  - "Porsche 911 (930) Turbo 1975" di Lexyc16 — https://sketchfab.com/3d-models/de1ffd344c41481892511f7fd332c136
  - "Alfa Romeo Giulietta QV" di MR.RIP (auto della Polizia: livrea, barra luci e proporzioni rifatte con tools/giulietta_polizia) — https://sketchfab.com/3d-models/1593b00458b14ae4a838f392a66d209d
  - Alfa Romeo Giulia dei Carabinieri: modello originale di questo progetto, costruito con tools/giulia_carabinieri
  - "Nissan Skyline R34 GT-R" di Lexyc16 — https://sketchfab.com/3d-models/ff8fb2251dfa4bb9979e7022c5a6666c
  - "Mazda RX-7 FD" di Lexyc16 — https://sketchfab.com/3d-models/d35ff630df614771b82e7b2f59035b1e
  - "Nissan 200SX Silvia S14" di Lexyc16 — https://sketchfab.com/3d-models/f2a917a924734a89a020e7f970e55e7c
  - "Lexus SC300 1993" di Lexyc16 — https://sketchfab.com/3d-models/2070ca6185464d8f9dd44a59e674392b
  - "2020 Lamborghini Sian FKP37 [Texture Reupload]" di Hari — https://sketchfab.com/3d-models/f59fafa2f66841988cd35a089c3067ca
  - "Ferrari Testarossa" di Lexyc16 — https://sketchfab.com/3d-models/82b38bec977044be82822ce598abafc6
  - "Lamborghini Urus 2018" di Kai Xiang — https://sketchfab.com/3d-models/32964087f5d24c3e90482724ddfc2fef
  - "Jaguar XJ220 1991" di Comrade1280 — https://sketchfab.com/3d-models/d99bb7b0fc0e4e3c9553246679dd067f

## Armi lunghe

- HK MP5, di quick_loop, CC BY 4.0: https://sketchfab.com/3d-models/c503d96157614fb78b5953d49e643b78 (ridotta e orientata con tools/longgun_convert.py)
- AK-47, di Billy Jackman, CC BY 4.0: https://sketchfab.com/3d-models/dc58144409534abbb60970638d171f9f (idem)
- Remington 870 Police Magnum, di 8sianDude, CC BY 4.0: https://sketchfab.com/3d-models/eea11de7e9d24b6683962b8388c319eb (idem)

## Pistole

- Beretta Pistol, di TORI106, CC BY 4.0: https://sketchfab.com/3d-models/f4dd70e419554f969e1b15fd2275ff55 (ridotta e orientata con tools/gun_convert.py)
- 9mm Pistol, di TORI106, CC BY 4.0: https://sketchfab.com/3d-models/43bc09f5aace4346a8a2b6e1580fc03f (idem)

## Interni degli edifici

- Mobili, lampade, scaffali, cibo e texture di pavimenti e muri: Poly Haven, CC0, https://polyhaven.com (ridotti con tools/room_convert.py)
- Da Sketchfab, tutti CC BY 4.0, ridotti con tools/room_convert.py:
  - "Slot Machine" di jacknelsonnsb — https://sketchfab.com/3d-models/3efc01588cd34eae99bc78a64fa0970c
  - "Simple Roulette Table" di Designed By Jonathan — https://sketchfab.com/3d-models/a128e643ea6149e686fe6b73ceb48ef9
  - "Casino Poker Table" di Nathan Powell — https://sketchfab.com/3d-models/f36fc75d825148618aa6e5cbfb43f28e
  - "Punching Bag" di Blender Artist — https://sketchfab.com/3d-models/a1bf5853e3324d5c98d5afd44060f0be
  - "Treadmill Machine" di Sousinho — https://sketchfab.com/3d-models/faed3a2a275b4fd68089e1d8bdfb7f89
  - "Bench Press" di Chad Green — https://sketchfab.com/3d-models/e6c409f6d6b0469cb401dbd736286e06
  - "Dumbbell Rack" di MH — https://sketchfab.com/3d-models/868439c605cf441e83d54a5fcfd64ab6
  - "Hospital Bed" di Matt LeMoine — https://sketchfab.com/3d-models/9cd9464990d2456e98b69978447852aa
  - "Glass Door Reach-In Refrigerator" di allenbranch — https://sketchfab.com/3d-models/c639ecb7af754050a8080a98eecce5ba
  - "Vending machine - Blue cow" di tboiston — https://sketchfab.com/3d-models/df63b6dae8894116a9114a7d73af80af
  - "Pizza BigBoss Pancho" di ponomarovmax — https://sketchfab.com/3d-models/29832125251a44939fae1a21a3288f88
  - "Mannequin (1900s): M size" di Aleksei Moskvin — https://sketchfab.com/3d-models/edce03ca9ee8410b8e0485504597389b
  - "Clothes Rack" di sara3dbear — https://sketchfab.com/3d-models/f797e187b19c45e89c87ce8826421f90

## Campagna fuori città
- Terreno, roccia, muri in pietra, tegole, intonaco (forrest_ground_01, rock_face_03, rustic_stone_wall, clay_roof_tiles_02, yellow_plaster), massi (rock_07, rock_09) e panchina (painted_wooden_bench): Poly Haven, CC0 — https://polyhaven.com
- Alberi generati con ez-tree di Daniel Greenheck, licenza MIT (testo in `src/vendor/eztree/LICENSE`), comprese le texture di cortecce e foglie — https://github.com/dgreenheck/ez-tree

## Città, lungomare e negozi nuovi
- Tutto da Poly Haven, CC0, https://polyhaven.com (ridotti con tools/room_convert.py): texture di muri, marciapiedi, lastre, legno e mattoni (`src/assets/city/`), CoffeeCart_01, outdoor_table_chair_set_01, standing_chalkboard_01, water_manhole_cover, street_lamp_01, ammo_box, baseball_bat, binoculars, bolt_action_rifle_7_62, carrot_cake, strawberry_chocolate_cake, croissant, food_apple_01, bananas, hamburger_buns, metal_stool_01, metal_tool_chest, old_gas_mask, crowbar_01, tea_set_01

## Porsche e Mustang (dal progetto Horizon Remade)
- Modelli CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), presi dalla versione adattata di Horizon Remade (https://github.com/Henry-fan88/horizon-remade) e modificati con tools/car_shop.py: meno poligoni, sportello separato, vernice ricolorabile
  - "Porsche 911 GT3 2022" di kevin (ケビン) — https://sketchfab.com/3d-models/porsche-911-gt3-2022-39df8be273464c6980171f5758bfde97
  - "Ford Mustang Shelby GT500" di Jiaxing — https://sketchfab.com/3d-models/ford-mustang-shelby-gt500-0eaa7a16796540f29461ddae05ecdeb3
  - "1967 Ford Mustang Fastback" di Mark Peters — https://sketchfab.com/3d-models/1967-ford-mustang-fastback-4096px2-02933292f4d64a52a9bec5923e24b0af
- Nomi e marchi delle auto appartengono ai rispettivi proprietari

## Multiplayer online
- Colyseus (server e @colyseus/sdk), licenza MIT, https://github.com/colyseus/colyseus

## Moto, barche, elicottero e transenne
- Modelli CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) da Sketchfab, modificati con tools/ride_shop.py: meno poligoni, ruote e rotori separati
  - "Motorcycle" di Silas6 — https://sketchfab.com/3d-models/693e83d86e1e4e5b95e4314dbdd95d40
  - "Classic Motorcycle" di Mora — https://sketchfab.com/3d-models/4b76c94d593b4dc297d91c5c545193da
  - "vespa_HP" di fox_amelie — https://sketchfab.com/3d-models/5431bb42de5743088c849ba080e7ac33
  - "Small Yacht" di Miguelangelo Rosario — https://sketchfab.com/3d-models/09a9fc4a0061464fba1bc3ba76848869
  - "Jetski" di cm21 — https://sketchfab.com/3d-models/d011473f3ea64da28bdc194013480610
  - "Traffic Barricades" di Caboose3d — https://sketchfab.com/3d-models/f11a890c0edc4381a1942b1f368bf7fa
- Modello CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) modificato con tools/ride_strada.py (Yamaha MT-09; ruote, freni e motore anche per la BMW M 1000 RR, la cui carena e' modellata nello script)
  - "Three Cylinder Naked Street Bike" di Jamie Hamel-Smith — https://sketchfab.com/3d-models/0897a975845647919728095d117a6255
- Modelli CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) preparati con tools/car_shop.py per il salone Monaco Prestige Motors
  - "Ferrari-laferrari" di theo9728 — https://sketchfab.com/3d-models/b9d276d098e543beaa1ff76d302cd842
  - "Pagani Huaryra" di unleasharun — https://sketchfab.com/3d-models/9459144183d84434aabb592e540be03d
  - "Koenigsegg Jesco" di tdh082 — https://sketchfab.com/3d-models/328d8a2b5db14133a1544fe4a371e8c4
  - "Ferrari 812 Superfast" di samsidparty — https://sketchfab.com/3d-models/4b25e16371e945719463fa475449d0b4
  - "Ferrari 488vpista" di theo9728 — https://sketchfab.com/3d-models/e6a5f5cbe7fd444cb858ee247926424a
  - "Bugatti Chiron" di Christopher_Gaming — https://sketchfab.com/3d-models/c69ac6665dd84362b2a1b328d687d88d
  - "McLaren P1" di hartwelkisaka — https://sketchfab.com/3d-models/e791b5aee5c6497c83994f4e5f1db84b
- Nomi e marchi delle auto e delle moto appartengono ai rispettivi proprietari

## Voci
- Le voci dei personaggi sono sintetiche, generate con intelligenza artificiale: Chatterbox Multilingual di Resemble AI (licenza MIT, https://huggingface.co/ResembleAI/chatterbox; versione ONNX https://huggingface.co/onnx-community/chatterbox-multilingual-ONNX). Il timbro di partenza di ogni personaggio, e le battute non ancora rifatte, vengono da Supertonic 3 (licenza OpenRAIL-M, https://github.com/supertone-inc/supertonic) tramite tools/registra_voci.py. Nessuna voce di persona reale è stata copiata.

## Interni delle auto
- Mani di chi guida: "WebXR generic hand" di Amazon, licenza MIT (testo in src/assets/mani/LICENSE.md) — https://github.com/immersive-web/webxr-input-profiles
- Texture di pelle, alcantara, carbonio e alluminio (`src/assets/interni/`): generate con intelligenza artificiale (Higgsfield) per questo gioco. L'abitacolo delle altre auto è ricavato dagli interni della Ferrari 458 indicata sopra.

## Moto di Riviera Moto
- Modelli CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) da Sketchfab, modificati con tools/moto_prepara.py: scala vera, meno poligoni, sterzo, forcella, ruote e cavalletto separati.
- `xdiavel.glb`: "2016 Ducati XDiavel S" di everhard, https://sketchfab.com/3d-models/46978b70448942bcaacfd4dd243ac98d
- `roadking.glb`: "Harley-Davidson Police" di Comrade1280, https://sketchfab.com/3d-models/79dc00298bf449d7bcfdf6eb32bd15ac
- `hdfxt.glb`: "Harley-Davidson Seventy-Two HD FXT 2015" di Alex.Ka., https://sketchfab.com/3d-models/15e67a3076494bb99ba7504c9913ceb5
- `fatboy.glb`: "Harley-Davidson Fat Boy" di Guillermo Willy Moral, https://sketchfab.com/3d-models/26f0690a3f9c4a90a096d95913aa6971
- `cb750.glb`: "Honda CB 750 F Super Sport 1970" di Alex.Ka., https://sketchfab.com/3d-models/f121301624174b179ca4d50158797b03
- `supersport.glb`: "Motorcycle [Ducati Super Sports]" di Noah, https://sketchfab.com/3d-models/ee644039cc634ae88be57e68a83c4aeb
- `gsxr.glb`: "Suzuki Motorcycle" di 3d.tech, https://sketchfab.com/3d-models/f1ac66f82029492b9f1cb72e34787b6c
- `panigale.glb`: "Ducati Panigale V4" di ROY, https://sketchfab.com/3d-models/47f87e3d70f644289e34cbff91255d0c
- `r3.glb`: "yamaha yzf-r3 2017" di e-restrepo1114, https://sketchfab.com/3d-models/e346487f74504cc780a4aa6b92c5ee24
- `desmo.glb`: "DUCATI" di André Luiz, https://sketchfab.com/3d-models/6b5be07a35e449aa97a3001f6dc6a197
- `monster.glb`: "Ducati Monster" di Charly Hayoz, https://sketchfab.com/3d-models/8c5f5943533e47b8af90873f6c6c8563
- `africa.glb`: "Honda Africa Twin Motorbike" di alban, https://sketchfab.com/3d-models/21d1679f7d7449bc8d38da537cbaf72d
- `h2r.glb`: "Kawasaki H2R" di BOSTJAN, https://sketchfab.com/3d-models/6dde401e539c47be8ecd0faabb798df3
- Manifesti del salone (`assets/hf/manifesti.jpg`): immagine generata con Higgsfield.
- Marchi e nomi delle moto appartengono ai rispettivi proprietari.

## Aeroporto
- Aerei ed elicottero (`src/assets/aerei/`): modelli CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) da Sketchfab, modificati con tools/aerei_convert.py: scala vera, meno poligoni, elica, rotori e carrello separati.
- `b733.glb`: "Boeing737" di manilov.ap, https://sketchfab.com/3d-models/259de41be0c7410e86b7e79be33d6b3a
- `b738.glb`: "Southwest-airlines-boeing-737 (1)" di Shawn 684 M, https://sketchfab.com/3d-models/58981b80c0c849d7afc8f5e45c7da0eb
- `b787.glb`: "Boeing 787" di brun.donizet, https://sketchfab.com/3d-models/af459757048a46c7a7b654c00e56f6d3
- `a330.glb`: "A330-941neo" di || Æ ||✓ᵛᵉʳᶦᶠᶦᵉᵈ||, https://sketchfab.com/3d-models/87d5b4104c50481a86fdfbb08241c408
- `piper.glb`: "Piper Pa 28 "Cadet"" di helijah, https://sketchfab.com/3d-models/ba310f1e1ba349c7a54ab9db92e48970
- `learjet.glb`: "Learjet-55" di aarohan.das, https://sketchfab.com/3d-models/ee63b26a22bd496d9b6fbb53fb43908d
- `eli.glb`: "Helicopter N200214" di Nyilonelycompany, https://sketchfab.com/3d-models/a56884ce9ec24d62943150b17a902cf4
- Marchi, livree e nomi degli aerei appartengono ai rispettivi proprietari; "Riviera Airways" è inventata. I suoni di motori e rotori sono sintetizzati dal gioco.

- Superfici di marmo, granito, cemento, noce, travertino, terrazzo e parquet, manifesti "Mutuo Casa" e "Nessuna scusa": immagini generate per il gioco con ChatGPT.
- Fiori, bosso, blocchi di pietra, intonaci, coppi, scaglie, sabbia, sampietrini, dipinti, lavagne, vetrine delle botteghe (`src/assets/astra/`) e studi dei quadri strumenti: immagini generate per il gioco con ChatGPT.
- Misure e scale dei quadri strumenti delle auto (`src/quadri.js`), arredi e facciate dei palazzi storici, degli hotel, dello stabilimento balneare e del centro massaggi: scritti in codice per il gioco con l'aiuto di ChatGPT, poi corretti e montati a mano.
- Prove di testi e di piccoli oggetti (`tools/glm/`): modello locale GLM-4 9B.
- Oggetti da strada (`src/pezzi/`): disegnati una parte alla volta da Qwen2.5-Coder 14B (fermata del bus, orologio, colonnina elettrica) e da DeepSeek-Coder 6.7B (panchina, paracarri con la corda), con misure, controlli e scritte di Claude.
- Giardini sopra i negozi (`src/pensile.js`): ChatGPT (Astra), con misure e correzioni di Claude.
- Giardini pubblici (`src/villa.js`), bocchettone e pistola del carburante (`src/bocchettone.js`), ritmo delle bracciate (`src/bracciate.js`): ChatGPT (Astra), con misure, collegamenti e correzioni di Claude.
- Pizzeria Da Bud (`src/pizzeriabud.js`, `src/telebud.js`): disegno, insegne, bandi e manifesti originali di Claude, omaggio ai film western comici; nessuna immagine o marchio altrui. Forno, tavolate, botti, padella e pizza (`src/arredobud.js`) e buggy (`src/dunabuggy.js`): ChatGPT (Astra), con misure e correzioni di Claude.
- Giostra dei cavalli e fontana monumentale (`src/dola_giostra.js`, `src/dola_fontana.js`): modelli di ChatGPT (Astra); movimenti (`src/movimenti/`) di Qwen2.5-Coder 14B; misure, prove, regole, luci e montaggio (`src/giostra.js`, `src/lunapark.js`) di Claude.
- Funivia del Belvedere (`src/dola_funivia.js`): modelli di ChatGPT (Astra), adattati da Claude (porte e cancelletti scorrevoli, braccio a gomito, scala centrale); movimento (`src/movimenti/funivia.js`) di Qwen2.5-Coder 14B; tracciato, funi, regole, prove, luci e montaggio (`src/funivia.js`, `src/salafunivia.js`) di Claude.
- Vita sul mare (`src/marevivo.js`, `src/vita.js`): movimenti di gabbiani, delfini e fuochi d'artificio (`src/movimenti/stormo.js`, `delfini.js`, `fuochi.js`) di Qwen2.5-Coder 14B; forme, luci, suono, immersione sotto le barche e prove di Claude.
- Quercia leggera (`src/movimenti/quercia.js`): tronco, rami e chioma scritti da Qwen2.5-Coder 14B sulle misure di Claude; corteccia e foglie sono le fotografie già usate per gli altri alberi.
- Pino marittimo (`src/movimenti/pino.js`): tronco, rami e chioma a ombrello di Qwen2.5-Coder 14B sulle misure di Claude. Ulivo (`src/movimenti/ulivo.js`): Qwen2.5-Coder 14B sulle misure di Claude. Corteccia e foglie sono le fotografie già usate per gli altri alberi.
- Windsurf e boe davanti alla spiaggia (`src/spiaggiamare.js`): percorso e dondolio di GLM-4 9B sulle misure di Claude (`src/movimenti/windsurf.js`, `src/movimenti/boa.js`); tavola, vela, velista e montaggio di Claude.
- Aquiloni, altalene, insegne al neon e cancello dell'Hotel Vesper (`src/moti.js`, `src/movimenti/`): movimenti di GLM-4 9B sulle misure di Claude; forme, suoni e montaggio di Claude; altalena di ferro disegnata da Qwen.
- Piccioni delle piazze (`src/piccioni.js`, `src/stormopiazza.js`, `src/formapiccione.js`): forma, movimenti, stormo e suoni di Claude.
- Passanti che si scansano (`src/movimenti/schiva.js`): regola di Qwen2.5-Coder 14B; collegamento ai passanti, precedenze e prove (`tools/prova_passanti.mjs`) di Claude.
- Oggetti di strada, spiaggia e parco (`src/pezzi/`): disegnati in locale da Qwen (qwen2.5-coder), DeepSeek (deepseek-coder) e GLM (glm4), quelli difficili da ChatGPT Astra; misure, controlli e montaggio con `tools/turno/`.
- Pioggia sul parabrezza vista da dentro: ritmo dei tergicristalli scritto da Qwen (modello locale) sulle misure di Claude, gocce e spazzole di Claude (`src/tergicristalli.js`).
- Arredi di Burger Riviera, Da Nino, Gelateria Azzurra, Moda Levante, Snack e Tabacchi, Riva Market e Commissariato (`src/cucina.js`, `src/arredonino.js`, `src/arredogelato.js`, `src/arredomoda.js`, `src/arredotabacchi.js`, `src/arredoquestura.js`): ChatGPT (Astra), con piante, misure, montaggio e correzioni di Claude (`src/arredi.js`, `src/rooms.js`).

## Vetrine, mare e gesti
- Vetrine dei negozi (`src/fronti.js`, `src/botteghe.js`), barche (`src/natanti.js`) e gesti delle persone (`src/movimenti.js`): modelli e movimenti scritti in codice per il gioco con l'aiuto di ChatGPT, poi rifiniti a mano. Manifesti e cartelloni (`src/affissioni.js`): immagini generate con ChatGPT, marche inventate.
- L'elicottero della polizia usa lo stesso modello dell'elicottero dell'aeroporto, con livrea disegnata dal gioco.

## Auto famose del traffico
- Modelli CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/) da Sketchfab (`src/assets/cars/strada/`), modificati con tools/auto_strada.py: scala vera, meno poligoni, materiali rifatti, ruote misurate.
- `giulietta.glb`: "Alfa Romeo Giulietta QV" di MR.RIP, https://sketchfab.com/3d-models/1593b00458b14ae4a838f392a66d209d
- `golf.glb`: "Volkswagen Golf GTI" di giuffridamassimino, https://sketchfab.com/3d-models/d576cd566ab74a37bfb4168c5348c21a
- `rs6.glb`: "Audi RS6 Avant" di mexiflush, https://sketchfab.com/3d-models/5cd2957f114742729290f1f499d2f60d
- `rs5.glb`: "Audi RS5" di WillisChiejina, https://sketchfab.com/3d-models/75d636ab26b1423ca61ffd0fd758fd0a
- `model3.glb`: "Tesla 2018 Model 3" di Ameer Studio, https://sketchfab.com/3d-models/5ef9b845aaf44203b6d04e2c677e444f
- `ducato.glb`: "2014 Fiat Ducato" di razor24, https://sketchfab.com/3d-models/8a651ad182414bb0a8b6c6d8d5bd7c01
- `trackhawk.glb`: "Jeep Grand Cherokee Trackhawk" di David_Holiday, https://sketchfab.com/3d-models/f8024595e11c48119877c9c7cc554abc
- `defender.glb`: "2021 Land Rover Defender 110" di David_Holiday, https://sketchfab.com/3d-models/26f042fcf1594890a529bfb41f0fae0d
- `granturismo.glb`: "Maserati Granturismo Mc Stradale" di Marcos Gigena, https://sketchfab.com/3d-models/c4aa1cf6461048e3b75a77ff027f90c6
- `c8.glb`: "2019 Chevrolet Corvette C8 Stingray" di Hari, https://sketchfab.com/3d-models/790c40ccff6843eab0b7b4bd18421ff8
- `supra.glb`: "2020 Toyota Supra GR" di Christopher_Gaming, https://sketchfab.com/3d-models/25ebf03549844a04b3691395686d006d
- `challenger.glb`: "( FREE ) Dodge Challenger SRT" di SDC PERFORMANCE™️, https://sketchfab.com/3d-models/38a1fd572beb433fa2d26d8c1070c8fa
- `m4cs.glb`: "BMW M4 CS G82 2021 (Sapphire Black Metallic)" di eldaaar, https://sketchfab.com/3d-models/a05107b16891426c98d0ab4b271acf03
- `beetle.glb`: "Volkswagen beetle old" di Iryna Makovska, https://sketchfab.com/3d-models/1ef808ab83e048008373eb4a9579df72
- `ghost.glb`: "Rolls Royce Ghost" di impozzible, https://sketchfab.com/3d-models/f93b7cfaff924ade9b2d0b7b5e5e6418
- `sl300.glb`: "Mercedes-Benz 300 SL Gullwing" di Lexyc16, https://sketchfab.com/3d-models/505241c829c540a4921533000736904e
- `lp400.glb`: "Lamborghini Countach LP400" di daelus, https://sketchfab.com/3d-models/cef185a8cd654827b5831f8cbff04ae2
- `countach.glb`: "2021 Lamborghini Countach LPI 800-4" di Lexyc16, https://sketchfab.com/3d-models/d76b94884432422b966d1a7f8815afb5
- `enzo.glb`: "Ferrari Enzo" di Carlos.Maciel, https://sketchfab.com/3d-models/96c16ea6d7704ad397a8f02bf0250bff
- `stratos.glb`: "Lancia Stratos HF - Rally - Alitalia Livery" di James Slater, https://sketchfab.com/3d-models/76dfbe905346419d817fa03d1e46e547
- Marchi, livree e nomi delle auto appartengono ai rispettivi proprietari.

## Sexy Disco Club
- Palazzo, sala, palco, privé e regole: nostri. Arredi, insegne al neon e passi di ballo: disegnati via codice con ChatGPT Astra (`arredodisco.js`, `neondisco.js`, `passidisco.js`).
- Musica del locale: brano originale a 124 battute al minuto, generato dal gioco (`musicadisco.js`); nessuna canzone esistente.
- Nome, insegne e testi sono di fantasia. Chi lavora e chi balla nel locale è adulto e vestito.

- **meshoptimizer** (Arseny Kapoulkine), licenza MIT: calcola le forme leggere usate da lontano. https://github.com/zeux/meshoptimizer

## Lungomare e casello
- Ruota panoramica, lampioni, fili di luci e casello: disegnati via codice con ChatGPT Astra, montati da noi (`ruotapanoramica.js`, `lampionemare.js`, `casellomodello.js`).
- Trailer: girato fotogramma per fotogramma dentro il gioco; titoli animati e finitura audio di ChatGPT (Astra), musica originale, rumori e montaggio di Claude.

## Soccorsi
- Ambulanza del 118 e autopompa dei Vigili del Fuoco: modelli disegnati via codice da ChatGPT Astra (`dola_ambulanza.js`, `dola_autopompa.js`), movimenti di soccorso e getto d'acqua di Qwen (`src/movimenti/`), guida, regole e montaggio di Claude. Sirene sintetizzate dal gioco.

## Montagne russe
- "La Mareggiata", giostra di fantasia sul mare: tracciato, stazione, treni, luci e giro in prima persona di Claude; calcolo della velocità in discesa di Qwen (`src/movimenti/discesa.js`). Suoni generati dal gioco.

## Trasporto pesante
- Tre motrici (ispirate a Scania R, Volvo FH16 e Iveco S-Way), quattro rimorchi (cisterna, ribaltabile, carrellone con escavatore, furgonato rigido chiuso), interni, sportelli e autoporto: disegnati via codice da Claude. Movimento del cassone ribaltabile e del rimorchio che segue di Qwen (`src/movimenti/ribalta.js`, `traino.js`). Suoni generati dal gioco. Ditta "Riviera Trasporti" inventata.

## Spiaggia attrezzata
- Pedalò con lo scivolo, torretta di salvataggio e ombrelloni: disegnati via codice da ChatGPT Astra (`dola_spiaggia.js`). Bandiera al vento di Qwen, movimenti del bagnino e del venditore di cocco di DeepSeek R1 (`src/movimenti/`). Regole, pedalata, noleggio, suoni e montaggio di Claude.

## Missioni nei palazzi
- 60 missioni in 26 posti della città (`src/incarichi.js`): testi, passi e prove di Claude. Frasi dei passanti in preparazione con DeepSeek R1, rilette da Qwen.

## Kartodromo del Lago
- **Linea del Lago (treno sopraelevato)**: treno modellato da ChatGPT Astra; orario di marcia scritto da Qwen; porte e viaggiatori in banchina scritti da DeepSeek R1; viadotto, stazioni, viaggio e suoni di Claude. Tutto originale.
- **Sala d’Armi Riva Nova (palestra di scherma)**: movimenti di affondo, parata, guardia, finta, saluto, lezione e prova delle armi e frasi di DeepSeek R1; lama che si piega e cavo dei rulli di Qwen; edificio, arredi, assalti e suoni di Claude.
- Pista di fantasia su un disegno dell'autore del gioco: tracciato, kart 125, regole di gara, avversari, box, tribuna, suoni e cronaca di Claude, disegnati e generati via codice. Calcolo del giro ideale, gomme e coppa di Qwen; meccanici, bandiera a scacchi ed esultanza dei piloti di DeepSeek R1 (`src/movimenti/`). Sponsor inventati.
