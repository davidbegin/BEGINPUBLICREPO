# 🔥 WiFi Deauth Tester 9000 🔥

**Requested by:** karmaistakenalready (karma might be taken, but this script isn't!)

## 📖 What Is This?

An **educational** WiFi security testing tool that sends deauthentication packets to test YOUR OWN wireless network's resilience. This demonstrates how WPA2 networks are vulnerable to deauth attacks and why WPA3 is important!

## ⚠️ IMPORTANT LEGAL NOTICE

**FOR EDUCATIONAL PURPOSES ONLY!**

- ✅ Use this ONLY on networks you own or have explicit written permission to test
- ❌ NEVER use this on public WiFi, neighbors' networks, or any network without authorization
- ⚖️ Unauthorized deauthentication attacks are **ILLEGAL** in most jurisdictions
- 🚨 Violating computer security laws can result in criminal prosecution

**Be responsible. Be ethical. Don't be that person.**

## 🎯 What It Does

1. Validates you're running as root (required for raw packet injection)
2. Checks that `aireplay-ng` is installed (part of aircrack-ng suite)
3. Validates the BSSID format (MAC address)
4. Verifies your wireless interface is in monitor mode
5. Sends 100 deauthentication packets to the broadcast address (FF:FF:FF:FF:FF:FF)
6. This causes all connected clients to disconnect temporarily from YOUR router

## 📋 Requirements

### Software
- **Arch Linux** (or any distro with aircrack-ng available)
- **aircrack-ng suite**: `sudo pacman -S aircrack-ng`
- **Root privileges**: Required for packet injection

### Hardware
- Wireless adapter that supports **monitor mode**
- Most modern USB WiFi adapters support this
- Built-in laptop WiFi may or may not work (depends on chipset)

## 🚀 Usage

### Step 1: Enable Monitor Mode

```bash
# Stop network manager from interfering
sudo systemctl stop NetworkManager

# Put your wireless adapter in monitor mode
sudo airmon-ng start wlan0

# This creates wlan0mon interface
```

### Step 2: Find Your Router's BSSID

```bash
# Scan for nearby networks
sudo airodump-ng wlan0mon

# Look for YOUR network and note the BSSID (MAC address)
# Example BSSID: AA:BB:CC:DD:EE:FF
```

### Step 3: Run the Deauth Test

```bash
sudo ./wifi-deauth-tester.sh AA:BB:CC:DD:EE:FF
```

Replace `AA:BB:CC:DD:EE:FF` with YOUR router's actual BSSID!

### Step 4: Clean Up

```bash
# Stop monitor mode
sudo airmon-ng stop wlan0mon

# Restart network manager
sudo systemctl start NetworkManager
```

## 🎨 Features

- ✨ Epic ASCII art banner
- 🎯 Comprehensive pre-flight checks
- 🔍 BSSID format validation
- 🛡️ Root privilege verification
- 📡 Interface existence checking
- 💬 Helpful error messages with solutions
- 🎭 Sarcastic comments (because security should be fun)
- ⏱️ Dramatic countdown before launch

## 🔧 Advanced Usage

### Custom Interface

If your monitor mode interface isn't `wlan0mon`:

```bash
export WIFI_INTERFACE=wlan1mon
sudo ./wifi-deauth-tester.sh AA:BB:CC:DD:EE:FF
```

### Testing Impact

After running the script:
- All WiFi clients should disconnect from your router
- They'll automatically reconnect within a few seconds
- Check your router's logs to see the disconnection events
- This demonstrates the vulnerability of WPA2 networks

## 🧪 What This Teaches

1. **WPA2 Vulnerability**: Deauth frames are unencrypted management frames
2. **Network Security**: Why upgrading to WPA3 is important
3. **802.11w**: Protected Management Frames (PMF) prevent this attack
4. **Monitoring**: How to detect unusual network activity
5. **Ethical Hacking**: The importance of authorized testing only

## 🛡️ How to Protect Against This

1. **Upgrade to WPA3**: Uses encrypted management frames
2. **Enable 802.11w**: Protected Management Frames (if available on WPA2)
3. **Monitor Network**: Set up alerts for unusual disconnections
4. **Physical Security**: Deauth attacks require proximity to your network

## 🐛 Troubleshooting

### "aireplay-ng not found"
```bash
sudo pacman -S aircrack-ng
```

### "Interface wlan0mon doesn't exist"
```bash
# Make sure monitor mode is enabled first
sudo airmon-ng start wlan0

# Or set the correct interface
export WIFI_INTERFACE=your_monitor_interface
```

### "Operation not permitted"
- Make sure you're running with `sudo`
- Some wireless drivers don't support packet injection
- Try an external USB WiFi adapter with better driver support

### "No response from router"
- Ensure you're in range of YOUR network
- Verify the BSSID is correct
- Check that your wireless adapter supports injection mode

## 📚 Learn More

- [Aircrack-ng Documentation](https://www.aircrack-ng.org/)
- [WiFi Deauthentication Explained](https://en.wikipedia.org/wiki/Wi-Fi_deauthentication_attack)
- [WPA3 Security Features](https://www.wi-fi.org/discover-wi-fi/security)
- [802.11w Protected Management Frames](https://en.wikipedia.org/wiki/IEEE_802.11w-2009)

## 🎮 Credits

- **Requested by:** karmaistakenalready
- **Created for:** Twitch chat fun requests
- **Powered by:** aircrack-ng suite
- **Inspired by:** Responsible security research

## 📄 License

Educational use only. Use responsibly and ethically!

---

*Remember: With great power comes great responsibility. Use this knowledge to improve security, not break it!* 🦸

**P.S.** - If you're reading this and thinking "I'm gonna test this on the coffee shop WiFi" - **DON'T**. That's illegal. Test YOUR network or set up a dedicated lab environment!
