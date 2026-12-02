#!/usr/bin/env bash
# SafeZone · installazione sul Raspberry Pi (Raspberry Pi OS 64 bit "Bookworm", con desktop)
# Uso: dalla cartella hardware/varco-pi →  bash install.sh
set -euo pipefail
QUI="$(cd "$(dirname "$0")" && pwd)"
UTENTE="${SUDO_USER:-$USER}"

echo "== 1/5 Pacchetti di sistema"
sudo apt-get update
sudo apt-get install -y python3-venv python3-opencv python3-picamera2 python3-serial unclutter
sudo apt-get install -y chromium || sudo apt-get install -y chromium-browser
BROWSER="$(command -v chromium || command -v chromium-browser)"

echo "== 2/5 Ambiente Python (usa anche i pacchetti di sistema per picamera2 e OpenCV)"
python3 -m venv --system-site-packages "$QUI/.venv"
"$QUI/.venv/bin/pip" install --upgrade pip
"$QUI/.venv/bin/pip" install onnxruntime numpy

echo "== 3/5 Modello AI"
mkdir -p "$QUI/models"
if [ -L "$QUI/models/ppe-sh17-yolov8n.onnx" ] || [ ! -s "$QUI/models/ppe-sh17-yolov8n.onnx" ]; then
  rm -f "$QUI/models/ppe-sh17-yolov8n.onnx"
  cp "$QUI/../../sito/public/models/ppe-sh17-yolov8n.onnx" "$QUI/models/"
fi

echo "== 4/5 Avvio automatico del programma (servizio systemd)"
sudo tee /etc/systemd/system/safezone.service >/dev/null <<UNIT
[Unit]
Description=SafeZone varco DPI
After=network.target
[Service]
User=$UTENTE
WorkingDirectory=$QUI
ExecStart=$QUI/.venv/bin/python $QUI/safezone_gate.py
Restart=always
RestartSec=3
[Install]
WantedBy=multi-user.target
UNIT
sudo systemctl daemon-reload
sudo systemctl enable --now safezone.service

echo "== 5/5 Schermo a tutto schermo all'accensione (Chromium in modalità kiosk)"
mkdir -p "/home/$UTENTE/.config/autostart"
cat > "/home/$UTENTE/.config/autostart/safezone-kiosk.desktop" <<DESK
[Desktop Entry]
Type=Application
Name=SafeZone kiosk
Exec=sh -c 'sleep 8; unclutter -idle 0.5 & $BROWSER --kiosk --noerrdialogs --disable-infobars --incognito http://localhost:8080/'
DESK
# Raspberry Pi OS recente usa labwc (Wayland): stesso comando nel suo file di avvio
mkdir -p "/home/$UTENTE/.config/labwc"
grep -q safezone "/home/$UTENTE/.config/labwc/autostart" 2>/dev/null || \
  echo "sh -c 'sleep 8; $BROWSER --kiosk --noerrdialogs --disable-infobars --incognito http://localhost:8080/' & # safezone" >> "/home/$UTENTE/.config/labwc/autostart"

echo
echo "Fatto. Le password del pannello RSPP sono nel registro del primo avvio:"
echo "   journalctl -u safezone --no-pager | grep password"
echo "Annotatele: non vengono più mostrate. Riavvia il Raspberry: si apre il varco a tutto schermo."
echo "Schermo verticale: Preferenze → Screen Configuration → Orientation: right (o left)."
