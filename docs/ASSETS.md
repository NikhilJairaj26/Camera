# Assets

No AI-generated images, ever. Real photos and real renders only. Every third-party asset gets an entry in `src/mock/credits.json` (shown on About page).

## Folders
```
public/renders/hero/        frame_0001.webp ..., /960/ mobile set, poster.webp, labels.json (built by `npm run frames`)
blender/                    hero_camera.blend (source scene), render_gpu.py, export_labels.py, labels_<n>.json
public/renders/categories/  one render per category for mega menu
public/models/              *.glb (Draco), max 3 MB each
public/images/products/     product photos (placeholder until client supplies)
public/images/shot-on/      sample photos for "Shot on" gallery
public/hdri/                studio HDRI (.hdr, 1k) for ProductViewer
public/sounds/shutter.mp3   CC0
```

## Free sources (check each licence)
| Need | Source | Licence |
| --- | --- | --- |
| 3D cameras/lenses/tripods/lights | Sketchfab (Downloadable + CC0/CC-BY filter), BlenderKit free | CC-BY needs credit; strip brand logos |
| HDRI + materials | Poly Haven | CC0 |
| Renderer | Blender Cycles | free |
| Photos | Unsplash, Pexels | free commercial; avoid visible logos |
| Fonts | Google Fonts (Space Grotesk, Inter, JetBrains Mono) | OFL |
| Icons | lucide-react + custom SVG | ISC/MIT |
| Shutter sound | Freesound CC0 | CC0 |

## Placeholder policy (Phase 1)
If a real image is not yet available, render a deliberate placeholder: `--graphite` block, frame corners, mono label `PHOTO PENDING — <product name>`. Never a random stock image of a different product. Never generated art.

## Mock catalogue (real model names, DEMO prices)
Cameras: Sony A7 IV, Sony A7C II, Sony FX3, Canon EOS R6 Mark II, Canon EOS R8, Canon EOS R5, Nikon Z6 III, Nikon Zf, Nikon Z8, Fujifilm X-T5, Fujifilm X-S20, Fujifilm X100VI
Lenses: Sony FE 24-70mm F2.8 GM II, Sony FE 85mm F1.8, Sigma 24-70mm F2.8 DG DN Art (E), Canon RF 24-105mm F4 L, Canon RF 50mm F1.8 STM, Canon RF 100-500mm L, Nikon Z 24-120mm f/4 S, Nikon Z 50mm f/1.8 S, Fujifilm XF 33mm F1.4, Tamron 28-75mm F2.8 G2 (E)
Lighting: Godox AD200 Pro II, Godox V1, Aputure Amaran 200x S, Godox SL60W II
Support: Manfrotto Befree Advanced, Peak Design Travel Tripod, DJI RS 4
Audio: Rode VideoMic GO II, Rode Wireless GO II, DJI Mic 2
Storage & Power: SanDisk Extreme PRO SDXC 128GB, Sony CFexpress Type A 160GB, Sony NP-FZ100
Bags: Peak Design Everyday Backpack 20L, Lowepro ProTactic 450 AW II
Drones: DJI Mini 4 Pro, DJI Air 3S
(Used: 4 of the above as graded used items. Rentals: FX3, R5, 100-500, DJI RS 4.)

## To collect from the client (Phase 3)
Store name + logo + domain, product list with prices/stock (Excel/billing export), billing software, selling model, authorised brands + warranty, rentals/used/trade-in yes/no, store + team photos, real product photos or 3D files, policies (returns, shipping, EMI, GST), contacts, WhatsApp, hours, map.
