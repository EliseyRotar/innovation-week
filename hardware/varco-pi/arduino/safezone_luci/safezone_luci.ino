// SafeZone · luci e cicalino della colonna (Arduino Nano / Uno)
// Il Raspberry Pi manda via USB una parola per riga: ATTESA, BADGE, CONTROLLO, OK, STOP, NEGATO.
// Libreria richiesta: FastLED (Gestione librerie → "FastLED").
//
// Collegamenti (vedi hardware/GUIDA_MONTAGGIO.md):
//   D6  → DIN striscia sinistra  (resistenza 330 Ω in serie)
//   D7  → DIN striscia destra    (resistenza 330 Ω in serie)
//   D5  → DIN 7 LED dietro l'esagono
//   D8  → base transistor 2N2222 (resistenza 1 kΩ) → cicalino attivo 5 V
//   GND Arduino = GND alimentatore LED = GND Raspberry (massa comune!)
//   Alimentatore 5 V 6 A → +5V strisce (con condensatore 1000 µF tra +5V e GND)
#include <FastLED.h>

#define N_STRISCIA 89      // 1,48 m × 60 LED/m
#define N_ESAGONO 7
#define PIN_SX 6
#define PIN_DX 7
#define PIN_HEX 5
#define PIN_BUZ 8
#define MAX_MA 4500        // limite di corrente: l'alimentatore è da 6 A

CRGB sx[N_STRISCIA], dx[N_STRISCIA], hexa[N_ESAGONO];
enum Stato { ATTESA, BADGE, CONTROLLO, OK, STOP, NEGATO };
Stato stato = ATTESA;
unsigned long t0 = 0;
String riga;

const CRGB GIALLO = CRGB(255, 170, 0), VERDE = CRGB(20, 255, 80), ROSSO = CRGB(255, 20, 40), BLU = CRGB(30, 80, 255);

void bip(int ms) { digitalWrite(PIN_BUZ, HIGH); delay(ms); digitalWrite(PIN_BUZ, LOW); }

void imposta(Stato s) {
  stato = s;
  t0 = millis();
  if (s == OK) bip(90);
  if (s == BADGE) bip(40);
  if (s == STOP || s == NEGATO) { for (int i = 0; i < 3; i++) { bip(220); delay(130); } }
}

void riempi(CRGB c) { fill_solid(sx, N_STRISCIA, c); fill_solid(dx, N_STRISCIA, c); }

void setup() {
  Serial.begin(115200);
  pinMode(PIN_BUZ, OUTPUT);
  FastLED.addLeds<WS2812B, PIN_SX, GRB>(sx, N_STRISCIA);
  FastLED.addLeds<WS2812B, PIN_DX, GRB>(dx, N_STRISCIA);
  FastLED.addLeds<WS2812B, PIN_HEX, GRB>(hexa, N_ESAGONO);
  FastLED.setMaxPowerInVoltsAndMilliamps(5, MAX_MA);
  FastLED.setBrightness(200);
  // test all'accensione: verde, giallo, rosso
  CRGB prova[] = { VERDE, GIALLO, ROSSO };
  for (CRGB c : prova) { riempi(c); FastLED.show(); delay(250); }
  imposta(ATTESA);
}

void leggiSeriale() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\n') {
      riga.trim();
      if (riga == "ATTESA") imposta(ATTESA);
      else if (riga == "BADGE") imposta(BADGE);
      else if (riga == "CONTROLLO") imposta(CONTROLLO);
      else if (riga == "OK") imposta(OK);
      else if (riga == "STOP") imposta(STOP);
      else if (riga == "NEGATO") imposta(NEGATO);
      riga = "";
    } else if (riga.length() < 16) riga += c;
  }
}

void loop() {
  leggiSeriale();
  unsigned long t = millis() - t0;
  switch (stato) {
    case ATTESA: {            // "respiro" giallo tenue: il varco è acceso
      uint8_t v = beatsin8(12, 10, 70);
      riempi(CRGB(v, v * 2 / 3, 0));
      break;
    }
    case BADGE:               // blu breve dopo il badge
      riempi(BLU);
      break;
    case CONTROLLO: {         // scansione: una fascia gialla sale e scende
      riempi(CRGB::Black);
      int pos = beatsin16(40, 0, N_STRISCIA - 1);
      for (int i = -6; i <= 6; i++) {
        int k = pos + i;
        if (k >= 0 && k < N_STRISCIA) { CRGB c = GIALLO; c.nscale8(255 - abs(i) * 38); sx[k] = c; dx[k] = c; }
      }
      break;
    }
    case OK:                  // tutta la colonna verde
      riempi(VERDE);
      break;
    case STOP:                // rosso lampeggiante per 2 s, poi fisso
    case NEGATO:
      riempi((t < 2000 && (t / 250) % 2) ? CRGB(CRGB::Black) : ROSSO);
      break;
  }
  // esagono: sempre acceso, colore dello stato
  CRGB h = stato == OK ? VERDE : (stato == STOP || stato == NEGATO) ? ROSSO : GIALLO;
  fill_solid(hexa, N_ESAGONO, h);
  FastLED.show();
  delay(16);
}
