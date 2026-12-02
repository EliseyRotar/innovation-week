// =====================================================================
//  SafeZone · Colonna del varco DPI · modello parametrico (misure in mm)
//  Team Catalyst · ITI G. Marconi Dalmine · Innovation Week 2026/27 con BASF
//
//  Costruzione ibrida:
//   - spina centrale in profilo di alluminio 20x40 (1600 mm)
//   - 5 coste stampate in 3D che tengono i pannelli
//   - frontale e fianchi in forex blu 3 mm, retro in plexiglass fumé 3 mm
//   - stampati in 3D: coste, tappo, testa telecamera (gialla), cornice schermo,
//     esagono del logo, vassoio dell'elettronica, morsetti del display
//
//  Uso:  openscad -D 'PEZZO="costa"' -o costa.stl colonna.scad
//        PEZZO = "assieme" (default) mostra tutto montato
// =====================================================================
PEZZO = "assieme";
ESPLOSO = 0;          // 0..1 per la vista esplosa
$fn = 64;

// ---------------- misure principali
W   = 200;    // larghezza colonna
D   = 130;    // profondità colonna
H   = 1600;   // altezza corpo (pannelli e spina)
T   = 3;      // spessore pannelli forex / plexi
BASE = [420, 300, 6];   // piastra in acciaio
RIB_Z = [0, 400, 800, 1200, H - 14];  // quote delle coste
RIB_H = 14;   // altezza costa
RIB_M = 10;   // larghezza del bordo della costa
SPINA = [20, 40];       // profilo alluminio (x, y)
SPINA_Y = 5;            // posizione della spina: davanti c'è display + Pi, dietro il vassoio dell'elettronica

// Touch Display 2 7" (verticale): 120.24 x 189.32 x 15, area attiva 86.94 x 154.56
DISP = [120.4, 189.6, 15];
DISP_ATT = [87, 154.6];
DISP_Z = 1450;          // centro dello schermo da terra (= 1450 + 6 di piastra)
// Esagono del logo
HEX_R = 34;  HEX_Z = 1180;
// Strisce LED in profilo alluminio 17x8 con diffusore opale
LED_W = 17; LED_D = 8; LED_X = W/2 - 4 - LED_W/2; LED_Z0 = 60; LED_L = H - 120;
// Testa telecamera
HEAD = [180, 92, 72]; HEAD_TILT = 15;  // gradi verso il basso (regolabile 0-25 stringendo il perno)
PIN_Z = 58;   // quota del perno dello snodo sopra il tappo
// Camera Module 3 Wide: scheda 25 x 24 mm, fori M2 a 21 x 12.5 mm
CAM = [25, 24, 12.5];

NAVY = [0.043, 0.122, 0.227]; YELLOW = [1, 0.77, 0]; ALU = [0.78, 0.8, 0.83];
SMOKE = [0.12, 0.13, 0.15, 0.45]; STEEL = [0.24, 0.26, 0.3];

module rbox(s, r = 4) {  // parallelepipedo con spigoli verticali arrotondati
  linear_extrude(s[2]) offset(r) offset(-r) square([s[0], s[1]], center = true);
}
module hexagon(r, h) { linear_extrude(h) circle(r, $fn = 6); }

// ======================================================= PEZZI STAMPATI
// Costa: telaio che tiene i pannelli e si stringe sulla spina con 2 viti M5 + dadi a T
module costa() {
  iw = W - 2*T; id = D - 2*T;
  difference() {
    union() {
      difference() { rbox([iw, id, RIB_H], 3); translate([0,0,-1]) rbox([iw - 2*RIB_M, id - 2*RIB_M, RIB_H + 2], 2); }
      // ponte che porta la spina
      translate([-SPINA[0]/2 - 8, -id/2 + 2, 0]) cube([SPINA[0] + 16, id - 4, RIB_H]);
    }
    // sede della spina
    translate([-SPINA[0]/2 - 0.3, SPINA_Y - SPINA[1]/2 - 0.3, -1]) cube([SPINA[0] + 0.6, SPINA[1] + 0.6, RIB_H + 2]);
    // viti M5 verso le cave del profilo (x2)
    for (y = [SPINA_Y - 10, SPINA_Y + 10]) translate([-W/2, y, RIB_H/2]) rotate([0, 90, 0]) cylinder(d = 5.5, h = W);
    // passaggio cavi davanti alla spina
    translate([0, SPINA_Y - SPINA[1]/2 - 22, -1]) rbox([SPINA[0] + 4, 30, RIB_H + 2], 6);
    // fori per le viti dei pannelli (inserti a caldo M3, 4 per lato)
    for (s = [-1, 1]) {
      for (y = [-id/2 + 25, id/2 - 25]) translate([s * (iw/2 - 6), y, RIB_H/2]) rotate([0, 90, 0]) cylinder(d = 4.2, h = 14, center = true);
      for (x = [-iw/2 + 30, iw/2 - 30]) translate([x, s * (id/2 - 6), RIB_H/2]) rotate([90, 0, 0]) cylinder(d = 4.2, h = 14, center = true);
    }
  }
}

// Tappo superiore con le orecchie per lo snodo della testa
module tappo() {
  difference() {
    union() {
      rbox([W, D, 6], 6);
      translate([0, 0, -8]) rbox([W - 2*T - 0.6, D - 2*T - 0.6, 8], 3);   // si incastra tra i pannelli
      // orecchie dello snodo, ai lati della testa (perno M5 a quota PIN_Z)
      for (x = [-HEAD[0]/2 - 9, HEAD[0]/2 + 1]) translate([x, -16, 6]) hull() {
        cube([8, 32, 1]); translate([0, 16, PIN_Z - 6]) rotate([0, 90, 0]) cylinder(d = 26, h = 8);
      }
    }
    translate([0, 0, -9]) rbox([W - 2*T - 12, D - 2*T - 12, 9], 3);          // svuotato
    translate([0, 10, -10]) cylinder(d = 22, h = 30);                         // cavo telecamera
    translate([-W, 0, PIN_Z]) rotate([0, 90, 0]) cylinder(d = 5.4, h = 2 * W); // perno M5 passante
    translate([0, SPINA_Y, -10]) cube([SPINA[0] + 0.6, SPINA[1] + 0.6, 30], center = true); // spina sporge 2 mm
  }
}

// Testa telecamera: guscio giallo in due metà (anteriore e posteriore)
module testa_intera() {
  difference() {
    hull() for (x = [-1, 1], z = [-1, 1]) translate([x * (HEAD[0]/2 - 18), 0, z * (HEAD[2]/2 - 18)]) rotate([90, 0, 0]) cylinder(r = 18, h = HEAD[1], center = true);
    // cavità interna
    hull() for (x = [-1, 1], z = [-1, 1]) translate([x * (HEAD[0]/2 - 18), 0, z * (HEAD[2]/2 - 18)]) rotate([90, 0, 0]) cylinder(r = 15, h = HEAD[1] - 6, center = true);
    // finestra obiettivo e anello
    translate([0, -HEAD[1]/2 - 1, 0]) rotate([-90, 0, 0]) cylinder(d = 16, h = 10);
    translate([0, -HEAD[1]/2 - 1, 0]) rotate([-90, 0, 0]) cylinder(d = 30, h = 1.6);
    // LED "camera attiva" (privacy) 5 mm
    translate([HEAD[0]/2 - 30, -HEAD[1]/2 - 1, 16]) rotate([-90, 0, 0]) cylinder(d = 5.2, h = 10);
    // fori per i perni M5 dello snodo
    translate([-HEAD[0], 0, 0]) rotate([0, 90, 0]) cylinder(d = 5.4, h = 2 * HEAD[0]);
    // uscita cavo telecamera sotto
    translate([0, 10, -HEAD[2]/2 - 1]) rbox([24, 8, 10], 2);
  }
  // supporto della Camera Module 3: 4 colonnine per viti M2 (interasse 21 x 12.5)
  translate([0, -HEAD[1]/2 + 3, 0]) for (x = [-10.5, 10.5], z = [-9.75, 2.75]) translate([x, 0, z]) rotate([-90, 0, 0])
    difference() { cylinder(d = 5, h = 6); cylinder(d = 1.8, h = 7); }
}
module testa_anteriore() { intersection() { testa_intera(); translate([-200, -200, -200]) cube([400, 200 + 4, 400]); } }
module testa_posteriore() { difference() { testa_intera(); translate([-200, -200, -200]) cube([400, 200 + 4, 400]); } }

// Cornice del display (si avvita sul frontale, copre i bordi del vetro)
module cornice() {
  B = [DISP[0] + 24, DISP[1] + 16, 5];
  difference() {
    union() {
      rbox(B, 10);
      translate([0, 0, 5]) linear_extrude(2, scale = [0.97, 0.98]) offset(10) offset(-10) square([B[0], B[1]], center = true);
    }
    translate([0, 0, -1]) rbox([DISP_ATT[0] + 4, DISP_ATT[1] + 4, 10], 3);
    for (x = [-1, 1], y = [-1, 1]) translate([x * (B[0]/2 - 6), y * (B[1]/2 - 6), -1]) cylinder(d = 3.4, h = 10);
  }
}
// Morsetto che tiene il display da dietro (x4)
module morsetto() {
  difference() {
    union() { cube([20, 14, 4]); translate([0, 0, 0]) cube([20, 4, DISP[2] + 4]); translate([0, 0, DISP[2] + 4 - 4]) cube([20, 12, 4]); }
    translate([10, 9, -1]) cylinder(d = 3.4, h = 6);
  }
}

// Esagono del logo (PETG bianco traslucido) con lo scudo in rilievo
module esagono() {
  difference() {
    union() { hexagon(HEX_R, 2); translate([0, 0, 2]) difference() { hexagon(HEX_R, 3); translate([0,0,-1]) hexagon(HEX_R - 4, 5); }
      translate([0, 0, 2]) linear_extrude(1.6) scale(0.42) shield2d(); }
  }
  translate([0, 0, -6]) difference() { hexagon(HEX_R - 6, 6); translate([0, 0, -1]) hexagon(HEX_R - 8, 8); }  // incastro nel foro
}
module fascia_pericolo(l, h) {   // adesivo giallo/nero
  color(YELLOW) linear_extrude(0.4) square([l, h], center = true);
  color([0.08, 0.08, 0.08]) translate([0, 0, 0.2]) linear_extrude(0.4) intersection() {
    square([l, h], center = true);
    for (i = [-12:12]) translate([i * 24, 0]) rotate(35) square([10, 3 * h], center = true);
  }
}
module shield2d() { polygon([[0, 46], [36, 33], [36, 4], [26, -22], [0, -40], [-26, -22], [-36, 4], [-36, 33]]); }

// Vassoio dell'elettronica: piastra verticale avvitata DIETRO la spina, si vede dal retro in plexi.
// Ospita Arduino Nano (43x18), cicalino 12 mm, morsettiera e passacavi.
module vassoio() {
  difference() {
    union() {
      rbox([150, 110, 3], 6);
      translate([-40, 15, 3]) for (x = [0, 38.1], y = [0, 15.2]) translate([x, y, 0]) difference() { cylinder(d = 6, h = 6); cylinder(d = 2.5, h = 7); } // Nano
      translate([45, 30, 3]) difference() { cylinder(d = 16, h = 9); translate([0,0,1]) cylinder(d = 12.4, h = 9); }    // cicalino
      translate([-35, -30, 3]) difference() { cube([70, 14, 8]); translate([3, -1, 3]) cube([64, 16, 6]); }               // morsettiera
      // logo inciso
      translate([0, -48, 3]) linear_extrude(0.8) text("SAFEZONE", size = 9, halign = "center", font = "DejaVu Sans:style=Bold");
    }
    for (y = [-35, 35]) translate([0, y, -1]) cylinder(d = 5.5, h = 10);       // viti M5 + dadi a T nella cava del profilo
    for (x = [-60, 60], y = [-20, 20]) translate([x, y, -1]) rbox([5, 14, 6], 2.5);  // fascette
  }
}

// ======================================================= PARTI COMPRATE (solo per l'assieme)
module display() { color([0.06, 0.06, 0.07]) cube([DISP[0], DISP[2], DISP[1]], center = true);
  color([0.1, 0.75, 0.4]) translate([0, -DISP[2]/2 - 0.2, 0]) cube([DISP_ATT[0], 0.4, DISP_ATT[1]], center = true); }
module pi5() { color([0.12, 0.42, 0.23]) cube([56, 1.6, 85], center = true); color([0.75, 0.77, 0.8]) translate([0, 8, 0]) cube([40, 14, 40], center = true); }
module striscia_led(on = [0.25, 1, 0.55]) {
  color(ALU) difference() { cube([LED_W, LED_D, LED_L]); translate([1.2, -1, -1]) cube([LED_W - 2.4, LED_D, LED_L + 2]); }
  color(on) translate([1.2, 0.6, 0]) cube([LED_W - 2.4, 1.2, LED_L]);
}

// ======================================================= ASSIEME
module assieme(stato = "ok") {
  e = ESPLOSO;
  luce = stato == "ok" ? [0.24, 1, 0.54] : [1, 0.18, 0.29];
  z0 = BASE[2];
  // piastra
  color(STEEL) translate([0, 0, 0]) rbox(BASE, 10);
  // fascia di pericolo sul bordo anteriore della piastra
  for (i = [-10:10]) color(i % 2 == 0 ? YELLOW : [0.08, 0.08, 0.08]) translate([i * 20 - 10, -BASE[1]/2 + 6, BASE[2]]) cube([20, 30, 0.6]);
  translate([0, 0, z0 + e * 40]) {
    // spina
    color(ALU) translate([-SPINA[0]/2, SPINA_Y - SPINA[1]/2, 0]) cube([SPINA[0], SPINA[1], H + 2]);
    // coste
    for (z = RIB_Z) color([0.2, 0.22, 0.26]) translate([0, 0, z]) costa();
    // fianchi forex
    for (s = [-1, 1]) color(NAVY) translate([s * (W/2 - T/2) + s * e * 120, 0, H/2]) cube([T, D - 2*T, H], center = true);
    // frontale forex con fori per schermo ed esagono e fascia di pericolo
    translate([0, -e * 160, 0]) {
      color(NAVY) difference() {
        translate([0, -D/2 + T/2, H/2]) cube([W, T, H], center = true);
        translate([0, -D/2, DISP_Z]) cube([DISP[0] + 1, 20, DISP[1] + 1], center = true);
        translate([0, -D/2 + 5, HEX_Z]) rotate([90, 0, 0]) hexagon(HEX_R - 6.3, 20);
      }
      translate([0, -D/2 - 0.3, 260]) rotate([90, 0, 0]) fascia_pericolo(W - 2*LED_W - 16, 60);
      // strisce LED sul frontale
      for (s = [-1, 1]) translate([s * LED_X - LED_W/2, -D/2 - LED_D, LED_Z0]) striscia_led(luce);
      // cornice + display + Pi
      color(NAVY * 0.8) translate([0, -D/2 - 0.5, DISP_Z]) rotate([90, 0, 0]) cornice();
      translate([0, -D/2 + T + DISP[2]/2 + e * 60, DISP_Z]) display();
      translate([0, -D/2 + T + DISP[2] + 8 + e * 140, DISP_Z]) pi5();
      // esagono
      color([0.95, 0.95, 0.9]) translate([0, -D/2 - 0.2, HEX_Z]) rotate([90, 0, 0]) esagono();
    }
    // retro in plexi fumé
    color(SMOKE) translate([0, D/2 - T/2 + e * 160, H/2]) cube([W, T, H], center = true);
    // vassoio elettronica
    color([0.25, 0.27, 0.3]) translate([0, SPINA_Y + SPINA[1]/2 + e * 80, 760]) rotate([-90, 0, 0]) vassoio();
    // tappo e testa
    translate([0, 0, H + e * 120]) {
      color(NAVY) tappo();
      color(YELLOW) translate([0, 0, PIN_Z + e * 120]) rotate([-HEAD_TILT, 0, 0]) testa_intera();
    }
  }
}

// ======================================================= SELEZIONE
if (PEZZO == "assieme") assieme("ok");
else if (PEZZO == "assieme_stop") assieme("stop");
else if (PEZZO == "costa") costa();
else if (PEZZO == "tappo") tappo();
else if (PEZZO == "testa_anteriore") rotate([90, 0, 0]) testa_anteriore();
else if (PEZZO == "testa_posteriore") rotate([-90, 0, 0]) testa_posteriore();
else if (PEZZO == "cornice") cornice();
else if (PEZZO == "morsetto") morsetto();
else if (PEZZO == "esagono") esagono();
else if (PEZZO == "vassoio") vassoio();
