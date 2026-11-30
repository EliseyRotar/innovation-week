# SafeZone: ricerca per un sito 3D interattivo di livello "award" (novembre 2026)

## 1. Stack consigliato e versioni

Versioni stabili lette da `https://registry.npmjs.org/<pkg>/latest` il 30/11/2026:

| Pacchetto | Versione | Note sulle peer dependency |
|---|---|---|
| three | **0.187.0** | |
| @react-three/fiber | **9.8.2** | richiede react >=19 <19.4, three >=0.156 |
| @react-three/drei | **10.7.9** | richiede fiber ^9 |
| @react-three/postprocessing | **3.2.2** | richiede postprocessing ^6.36 (attuale 6.39.6) e fiber >=9.7 |
| react / react-dom | **19.3.1** | |
| vite | **8.4.0** | @vitejs/plugin-react **6.3.0** |
| gsap | **3.15.1** | tutti i plugin gratuiti, ScrollTrigger e SplitText compresi |
| lenis | **1.3.29** | wrapper React in `lenis/react` |
| motion (ex framer-motion) | **14.14.0** | |
| altri | | @react-three/rapier 2.2.0, @gltf-transform/cli 4.5.1, 3dmol 3.0.0, @threlte/core 8.7.0, @splinetool/react-spline 4.2.0, maath 0.10.8 |

**Raccomandazione: React 19 + Vite 8 + R3F 9 + drei + @react-three/postprocessing + GSAP ScrollTrigger + Lenis.** Il risultato è un build statico che va su Cloudflare Pages senza modifiche.

- **R3F e drei.** È l'ecosistema più ricco di helper già pronti: `useGLTF`, `Environment`, `ContactShadows`, `Html` per gli hotspot, `ScrollControls`, `PerformanceMonitor`, `AdaptiveDpr`, `Bvh`, `MeshTransmissionMaterial` per vetro e liquidi, `Float`.
- **Three.js "vanilla".** Ha più controllo e un bundle più leggero, ma richiede più codice per gestire lo stato della UI. Ha senso solo se il team non usa React.
- **Spline.** È veloce per prototipare, ma il runtime è pesante, i materiali e il post-processing sono limitati e la lock-in è forte. Non è da award. Va bene al massimo per un mockup.
- **Threlte 8.** È l'equivalente di R3F per Svelte ed è ottimo, ma l'ecosistema è più piccolo. Sceglietelo solo se il team usa già Svelte.
- **Scroll.** Usate Lenis per lo smooth scroll e GSAP ScrollTrigger per scrub e pin. Sincronizzate i due con `lenis.on('scroll', ScrollTrigger.update)` e `gsap.ticker.add(t => lenis.raf(t*1000))`. Usate motion solo per le micro-interazioni della UI in DOM, come i menu e le card.
- **WebGPU.** Three r187 ha `WebGPURenderer` con fallback WebGL e shader in TSL. IVRESS, FWA SOTM a maggio 2026, lo usa. Per un progetto studentesco WebGL2 resta la scelta più sicura.

## 2. Riferimenti award e tecniche da copiare

1. **Oryzo, di Lusion** (https://oryzo.ai). Awwwards Site of the Month ad aprile 2026 secondo un blog di terzi, non verificato su Awwwards. Un unico oggetto prodotto renderizzato dal vivo. Lo scroll muove la camera in profondità sull'asse Z, con easing inerziale. Da copiare: un hero con un solo oggetto "eroe", per esempio la scatola SafeZone o un fusto con sensore.
2. **iyO One, Interactive WebGL Exploded View**, di Matteo Donini (https://www.iyo.ai/iyo-one, scheda su https://www.awwwards.com/inspiration/interactive-webgl-exploded-view-iyo). Da copiare: l'**exploded view** legata allo scroll. Ideale per scomporre l'hardware SafeZone: Raspberry Pi, camera, case e sensori, ogni pezzo con la sua etichetta.
3. **D2C Life Science** (https://www.d2c-lifescience.com/). Awwwards SOTD e Developer Award il 22/02/2026; stack Three.js, GSAP e Blender. Nell'hero un cubo di Rubik algoritmico si risolve, esplode e si trasforma in una pillola. Da copiare: un **morph di forme legato allo scroll**, per esempio un fusto che si trasforma in molecola e poi in uno scudo.
4. **Cartier Watches & Wonders 2026, di Immersive Garden** (https://www.cartier.com/en-fr/watchesandwonders). Awwwards SOTD; stack Three.js, GLSL, GSAP e Lenis. Sei "stanze" 3D separate collegate dallo scroll, con audio Web Audio. Da copiare: una **stanza per ogni scenario di rischio** (stoccaggio, travaso, laboratorio).
5. **Explore Primland** (https://explore.ownprimland.com). Awwwards SOTD a febbraio 2026. La camera sorvola il terreno in volo seguendo lo scroll, con nebbia atmosferica. Da copiare: un **flythrough dell'impianto** con nebbia e foschia di vapori.
6. **Hubtown, di Unseen Studio** (https://hubtown.co.in). Awwwards SOTD a giugno 2026. Un monolite luminoso e una **rivelazione al passaggio del cursore**, in cui una maschera shader scopre dettagli. Da copiare: una "torcia" col cursore che rivela i pericoli nascosti, come una visione termica o a raggi X dell'impianto.
7. **Codrops, "Scroll-Driven 3D Gallery Using a Blender Camera Path"**, 07/07/2026 (https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/). Si disegna in Blender una curva per il percorso della camera, la si esporta convertendo l'asse Z-up in Y-up e la si campiona con `CatmullRomCurve3.getPointAt(progress)`. È **la tecnica principale per il percorso della camera**.
8. **Codrops, "Camera Fly-through on Scroll with Theatre.js + R3F"** (https://tympanus.net/codrops/2023/02/14/animate-a-camera-fly-through-on-scroll-using-theatre-js-and-react-three-fiber/). È un'alternativa per coreografare la camera con un editor visuale.
9. **Codrops, "Reactive Depth: Scroll-Driven 3D Image Tube with R3F"**, 17/02/2026 (https://tympanus.net/codrops/2026/02/17/reactive-depth-building-a-scroll-driven-3d-image-tube-with-react-three-fiber/). È uno schema R3F con scroll e velocità che deformano gli shader.
10. **Iventions** (https://iventions.com/). Awwwards SOTD e CSSDA Website of the Month. Oggetti illuminati come installazioni sotto un faro, con reveal GSAP che guidano la visita.

**Ricetta "premium" per SafeZone:**
- **Loader con conteggio reale.** Usate `useProgress` di drei. Mostrate una striscia hazard giallo/nera che si riempie, poi la camera entra con un dolly.
- **Hotspot.** Usate `<Html occlude>` di drei, con pallini gialli pulsanti sui fusti; al clic si apre un pannello con la scheda di sicurezza (SDS) e i pittogrammi GHS.
- **Post-processing.** Bloom solo sugli emissivi gialli e rossi delle luci di allarme, più Vignette, N8AO (ambient occlusion), una leggera ChromaticAberration durante l'"allarme" e Noise.
- **Stato di allarme.** Lo shader vira verso il rosso #C8102E, la camera trema e un fresnel evidenzia l'oggetto a rischio.
- **Fisica leggera.** Usate @react-three/rapier per fusti che cadono o per l'impilamento. Disattivatela su mobile.
- **Tipografia cinetica.** Usate GSAP SplitText.

## 3. Asset 3D gratuiti (licenze verificate tramite API)

**Poly Haven: tutto CC0, glTF scaricabile.**
- Modelli: `steel_frame_shelves_01`/`02`/`03`, `modular_industrial_pipes_01`, `modular_pipes`, `industrial_pastic_container` (lo slug sul sito è scritto proprio così), `plastic_jerrycan`, `metal_jerrycan`, `Barrel_01`/`02`, `barrel_03`, `bleach_bottle`, `drain_cleaner`, `multi_cleaner_5_litre`, `plastic_bottle_gallon`, `chemistry_set`, `bunsen_burner`, `industrial_microscope`, `old_gas_mask`, `garden_gloves_01`, `korean_fire_extinguisher_01`, `security_camera_01`/`02`, `circuit_board`, `WetFloorSign_01`, `fire_alarm`, `propane_tank`, `small_lpg_tank`, `hanging_industrial_lamp`, `flood_lights`, `modular_factory_facade`, `worn_metal_rack`, `power_box_01`.
- L'URL di ogni modello è `https://polyhaven.com/a/<slug>`, per esempio https://polyhaven.com/a/steel_frame_shelves_01.
- HDRI industriali (stesso formato URL): `industrial_pipe_and_valve_01` e `_02`, `empty_warehouse_01`, `machine_shop_01`/`02`/`03`, `boiler_room`, `peppermint_powerplant`, `factory_yard`, `industrial_workshop_foundry`, `hangar_interior`, `vintage_measuring_lab`, `industrial_sunset_puresky`. Per i close-up del prodotto: `studio_small_08` e `studio_kontrast_03`. Usate la versione a 1k o 2k in formato .hdr, oppure convertitela in KTX2 o in un PNG RGBM.

**Sketchfab: CC Attribution (CC-BY), scaricabili, quindi va citato l'autore.** Gli URL `https://sketchfab.com/models/<uid>` reindirizzano alla pagina del modello.

| Asset | URL | Licenza e note |
|---|---|---|
| IBC Container (5,9k facce) | https://sketchfab.com/models/8b80338880564f6e9c97aa517c60ec37 | CC-BY |
| IBC (1,9k facce) | https://sketchfab.com/models/28cd6d92f6e549ca87a63e2150f0aed4 | CC-BY |
| IBC Tank | https://sketchfab.com/models/a6c6ae1f847245d783c82e4b5f4b9841 | **CC-BY-NC**: evitatelo, perché c'è un partner aziendale |
| Oil Drums (fusti da 200 L) | https://sketchfab.com/models/f98003d19cd247f8aa4daad50c28512a | CC-BY |
| Oil Drum (gioco, 1k facce) | https://sketchfab.com/models/6a6a7ece4bc04105b8a229594d30b5ef | CC-BY |
| Pallets and plastic barrels | https://sketchfab.com/models/69c5edc16812458ca800703e0a7c246b | CC-BY |
| Chemical tank | https://sketchfab.com/models/63c001e74ff5402fbcf1338479c9c0c5 | CC-BY |
| Large Industrial Storage Tanks | https://sketchfab.com/models/bd3ac97071104b64bc388a155b64f79e | CC-BY |
| Hard hat | https://sketchfab.com/models/a1328e74b0f44b4284af05eb2aa5cfb6 | CC-BY, 2,7k facce |
| Safety Goggles | https://sketchfab.com/models/355f1e119c33452ea9e2e8d306360435 | CC-BY, 5,7k facce |
| Work gloves | https://sketchfab.com/models/991e775b6b5b4fdab682af56d08bb119 | CC-BY |
| Safety Equipment pack | https://sketchfab.com/models/33805ee4d24a4206b3c6e96ac0143dcf | CC-BY |
| Conical Flask | https://sketchfab.com/models/f2991abcaaa44616ad5f72d29a3d47b3 | CC-BY |
| Graduated Cylinders | https://sketchfab.com/models/e0a1a66e2d104e4fb5b410ea84cd6b6f | CC-BY |
| Round Bottom Flasks | https://sketchfab.com/models/7433a11498464de78f7751578bbbe211 | CC-BY |
| Warehouse Shelving Unit (424 facce) | https://sketchfab.com/models/788cc9b477684951934ff8b1ebb978e1 | CC-BY |
| Raspberry Pi 3 (6,8k facce) | https://sketchfab.com/models/2d308283fc0f4d27b81f17a2793c5c4d | CC-BY |
| Raspberry Pi Cam V2.1 | https://sketchfab.com/models/42225e7f8e7a4cbab6e86b4e912efd5a | CC-BY, ~300k facce: da decimare |
| CCTV Camera | https://sketchfab.com/models/e69d5eb37ffb4f188e4d3c84a5d79cdc | CC-BY |

- **Kenney, CC0:** https://kenney.nl/assets/factory-kit e https://kenney.nl/assets/survival-kit, in stile low-poly.
- **Quaternius, CC0:** https://quaternius.com/packs/scifiessentialskit.html e https://quaternius.com/packs/survival.html.
- **poly.pizza:** il sito ha restituito 403 allo script, quindi va verificato a mano su https://poly.pizza. La licenza è CC0 o CC-BY a seconda del modello.

Gli ultimi tre sono stilizzati. Non mescolateli con asset PBR realistici: scegliete uno stile solo.

## 4. Performance su mobile

- **Pipeline degli asset.** Usate `npx @gltf-transform/cli optimize in.glb out.glb --compress meshopt --texture-compress ktx2 --texture-size 1024`. KTX2 richiede KTX-Software installato; in alternativa usate `--texture-compress webp`. In più `simplify` e `dedup`. Docs: https://gltf-transform.dev/cli
- **Meshopt o Draco.** Meshopt ha un decoder più leggero e decomprime più in fretta; Draco comprime meglio solo le geometrie. `useGLTF` di drei gestisce entrambi. Self-hostate i decoder Draco e Basis in `/public` anziché caricarli da CDN.
- **KTX2.** Usate `KTX2Loader` con `setTranscoderPath` e `detectSupport(gl)`, nel `useGLTF(url, true, true, loader => loader.setKTX2Loader(...))` (https://threejs.org/docs/#examples/en/loaders/KTX2Loader). Le texture restano compresse anche nella memoria della GPU, cosa cruciale su iOS.
- **gltfjsx `--transform`.** Converte il modello in componenti JSX, compresi i passaggi di compressione (https://github.com/pmndrs/gltfjsx).
- **Scalare la qualità.**
  - Usate `<Canvas dpr={[1, 2]}>`.
  - `<PerformanceMonitor onDecline={() => setDpr(1)} onIncline={...}>` (https://drei.docs.pmnd.rs/performances/performance-monitor) abbassa DPR e post-processing quando servono, insieme a `<AdaptiveDpr pixelated/>` e `<AdaptiveEvents/>`.
  - Con `frameloop="demand"` si renderizza solo quando la scena cambia.
  - Su mobile disattivate SSAO e la fisica e usate `<Bvh>` per il raycast (https://r3f.docs.pmnd.rs/advanced/scaling-performance).
  - Instancing per fusti e scaffali (`<Instances>`/`<Merged>`), ombre "bakate" o `ContactShadows` con `frames={1}`.
- **Riduzione del movimento.** Con `matchMedia('(prefers-reduced-motion: reduce)')` disattivate Lenis, lo scrub della camera e lo shake, e mostrate sezioni statiche con dissolvenze. Gestitelo con `gsap.matchMedia()`.
- **Fallback senza WebGL.**
  - Usate la prop `fallback` di `<Canvas>` (R3F 9) oppure fate un test con `canvas.getContext('webgl2')`. Se fallisce, mostrate un poster AVIF o WebP e un video MP4 in loop.
  - Il contenuto testuale deve stare sempre nel DOM, per SEO e accessibilità.
  - Caricate il Canvas in lazy loading (`React.lazy`) dopo il primo paint.
- **Cloudflare Pages.** Nel file `_headers` impostate `Cache-Control: public, max-age=31536000, immutable` su `/assets/*` e sui `.glb`/`.ktx2` (https://developers.cloudflare.com/pages/configuration/headers/). Tenete d'occhio il limite di 25 MiB per file.

## 5. Molecole 3D

**Formato degli URL PUG REST**, verificato (docs: https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest):
- Per nome: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/<nome>/SDF?record_type=3d`
- Per CID: `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/<CID>/SDF?record_type=3d`. Esiste anche `/JSON?record_type=3d`, che restituisce le coordinate in `coords[].conformers[].x/y/z`, gli elementi in `atoms.element` e i legami in `bonds.aid1/aid2/order`.

**Esiti per i tre composti:**
- **Acetone, CID 180:** il 3D funziona (10 atomi, 9 legami). https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/180/SDF?record_type=3d
- **Acido solforico, CID 1118:** il 3D funziona (7 atomi). https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/1118/SDF?record_type=3d
- **Ipoclorito di sodio, CID 23665760:** il 3D restituisce **404**, perché è un sale e PubChem non genera conformeri 3D per le miscele ioniche.
  - Soluzione: usate l'acido ipocloroso, CID 24341, che ha il 3D: https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/24341/SDF?record_type=3d
  - Oppure costruite a mano lo ione ClO⁻ (legame Cl–O di circa 1,69 Å) con una sfera Na⁺ separata.

**CORS:** le risposte hanno `Access-Control-Allow-Origin: *`, quindi il fetch diretto dal browser funziona.
- Durante il test, però, PubChem ha risposto più volte con **503 PUGREST.ServerBusy**; il limite d'uso è di circa 5 richieste al secondo e 400 al minuto.
- Raccomandazione: **scaricate gli SDF al momento del build e serviteli come file statici** da `/public/molecules/*.sdf`. In alternativa usate una Pages Function come proxy con cache.

**Rendering:**
- **3Dmol.js** (npm `3dmol` 3.0.0, https://3dmol.csb.pitt.edu/doc/global.html) carica direttamente da PubChem: `$3Dmol.download('cid:180', viewer, {})`, oppure da un file locale con `viewer.addModel(sdfText, 'sdf')` e `setStyle({stick:{}, sphere:{scale:0.3}})`. È rapido, ma usa un canvas separato e un'estetica diversa dal resto del sito.
- **In R3F (consigliato, per coerenza visiva):** fate il parsing dell'SDF con `SDFLoader` in `three/examples/jsm/loaders/` oppure con un parser V2000 di circa 30 righe (blocco atomi xyz più simbolo, blocco legami). Poi:
  - atomi come `<Instances>` di sfere con colori CPK: O rosso hazard #C8102E, S giallo safety #FFC400, C grigio, H bianco, Cl verde;
  - legami come cilindri orientati con `quaternion.setFromUnitVectors`;
  - `MeshPhysicalMaterial` con clearcoat, rotazione con `Float` e bloom leggero.
- È ideale per una sezione "conosci la sostanza" in cui la molecola si assembla durante lo scroll.

## Fonti principali

- Registry npm: https://registry.npmjs.org/three/latest e gli altri pacchetti allo stesso indirizzo
- https://www.utsubo.com/blog/best-threejs-websites-2026
- https://www.hontran.dev/blog/best-award-winning-websites-2026
- https://www.awwwards.com/sites/d2c-life-science
- https://www.awwwards.com/inspiration/interactive-webgl-exploded-view-iyo
- Tutorial Codrops citati al punto 2
- API di Poly Haven (https://api.polyhaven.com/assets) e di Sketchfab (https://api.sketchfab.com/v3/search), da cui vengono i dati sulle licenze
- https://gsap.com/docs/v3/Plugins/ScrollTrigger/
- https://lenis.darkroom.engineering
- https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest

**Limiti della verifica:** gli award di Oryzo, Hubtown, Primland e Cartier vengono da blog di terzi, non dalle pagine Awwwards. poly.pizza non è stato verificato.
