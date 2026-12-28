---
title: Digital Forensics Tasks
date: 2025-07-14
summary: File carving, disk imaging, an Autopsy investigation and Fail2Ban, worked through on practice evidence images.
notion: https://phantom-creates.notion.site/Digital-Forensics-Tasks-2309277f9fa380788214fa76468aa361
---

## Overview

Conducted forensic analysis using file carving, imaging, and investigation tools on Kali Linux, processing NIST-provided images (2020JimmyWilson.E01, 4Dell Latitude CPi.E01) and implementing intrusion prevention with Fail2Ban.

## Task 1: File Carving

- Converted 2020JimmyWilson.E01 to `image.raw` using `ewfexport` for tool compatibility.

![Kali terminal: ewfexport converting 2020JimmyWilson.E01 to a raw image](images/digital-forensics-tasks/01.webp)

- Carved files with Foremost (`foremost -i image.raw -o foremost_output`), recovering over 2,000 JPGs, organized by file type.

![Kali terminal: Foremost carving files from image.raw](images/digital-forensics-tasks/02.webp)

- Used MagicRescue with JPEG-EXIF recipe (`magicrescue -r /usr/share/magicrescue/recipes/jpeg-exif -d magic_output -M 5 image.raw`), recovering 1,800 JPGs.

![Kali terminal: MagicRescue recovering JPEG files](images/digital-forensics-tasks/03.webp)

- Extracted metadata from Foremost’s JPGs using ExifTool (`exiftool foremost_output/jpg/*.jpg > exif_output.txt`), capturing timestamps and device data.

![Kali terminal: ExifTool metadata for a carved JPEG](images/digital-forensics-tasks/04.webp)

- Created `carving_tools_analysis.sh` to automate tool execution, timing Foremost (14s), MagicRescue (1220s), and ExifTool (~0s).

![Carving tool timing results by recipe](images/digital-forensics-tasks/05.webp)

- Compared outputs, noting Foremost’s broader file type support (e.g., ZIP) versus MagicRescue’s recipe dependency.

## Task 2: Forensic Imaging

- Converted 2020JimmyWilson.E01 to `image.raw` using `ewfexport` for Guymager and dd compatibility.
- Used Guymager GUI (`sudo guymager`) to manually add and acquire `image.raw` as .E01, inputting case details.

![Guymager main window listing the virtual disk](images/digital-forensics-tasks/07.webp)
![Guymager Devices menu with Add special device](images/digital-forensics-tasks/08.webp)
![Choosing the raw image file in Guymager](images/digital-forensics-tasks/09.webp)
![Guymager context menu with Acquire image](images/digital-forensics-tasks/10.webp)
![Guymager acquire dialog with case details and MD5 selected](images/digital-forensics-tasks/11.webp)
![Guymager acquisition running](images/digital-forensics-tasks/12.webp)
![Guymager log showing source and image MD5 hashes verified](images/digital-forensics-tasks/13.webp)

- Created .dd image with `dd` (`dd if=image.raw of=dd_image.dd bs=4M status=progress`), verifying integrity with `md5sum`.

![Kali terminal: dd copying image.raw, then md5sum giving the same hash for both files](images/digital-forensics-tasks/14.webp)

- Loaded 2020JimmyWilson.E01 in FTK Imager on Windows VM, exported as .E01, and verified with MD5/SHA1 hashes.

![FTK Imager main window](images/digital-forensics-tasks/15.webp)
![FTK Imager File menu, Add Evidence Item](images/digital-forensics-tasks/16.webp)
![FTK Imager source type, Image File selected](images/digital-forensics-tasks/17.webp)
![FTK Imager source path for 2020JimmyWilson.E01](images/digital-forensics-tasks/18.webp)
![FTK Imager with the evidence loaded](images/digital-forensics-tasks/19.webp)
![FTK Imager context menu with Export Disk Image](images/digital-forensics-tasks/20.webp)
![FTK Imager Create Image dialog](images/digital-forensics-tasks/21.webp)
![FTK Imager image type selection](images/digital-forensics-tasks/22.webp)
![FTK Imager evidence item information](images/digital-forensics-tasks/23.webp)
![FTK Imager creating the image](images/digital-forensics-tasks/24.webp)
![FTK Imager results with matching MD5 and SHA1 hashes](images/digital-forensics-tasks/25.webp)

- Compared tools: `dd` (fast, CLI-only), Guymager (GUI, requires conversion), FTK Imager (user-friendly, auto-hashing).

| Feature | dd (Linux Command) | Guymager | FTK Imager |
| --- | --- | --- | --- |
| Performance | Efficient and fast on Linux; slower when hashing is involved. | Moderate performance; depends on system specs. | Fast imaging with integrated hash calculation. |
| Ease of Use | Difficult for beginners due to CLI. | User-friendly GUI but requires pre-conversion of .E01. | Very user-friendly, especially for beginners. |
| GUI vs CLI | CLI only, requires manual input and scripting. | GUI-based, easy to navigate for non-technical users. | GUI-based, intuitive, and widely used in the industry. |
| Speed | Fast due to bit-by-bit copying; slower if hashing is involved. | Moderate speed, depending on system specs. | Fast with automatic hash generation and verification. |
| Accuracy | High, as it performs raw duplication with no alteration. | Accurate, but reliant on manual steps and pre-conversion. | High accuracy with automatic hash verification. |
| Use Case Scenarios | Best for simple raw duplications and Linux environments. | Suitable for GUI-based Linux users, especially in raw or .E01 formats. | Ideal for comprehensive forensics with hash integrity in Windows-based environments. |

## Task 3: Digital Investigation with Autopsy

- Converted 4Dell Latitude CPi.E01 to raw format using `ewfexport` for Autopsy compatibility.
- Created Autopsy case, adding raw image as data source and configuring ingest modules (File Type, Keyword Search, Recent Activity, Hash Lookup, Extension Mismatch).

![Autopsy: new case information](images/digital-forensics-tasks/27.webp)
![Autopsy: examiner details](images/digital-forensics-tasks/28.webp)
![Autopsy: selecting the raw image as data source](images/digital-forensics-tasks/29.webp)
![Autopsy: keyword list for the investigation](images/digital-forensics-tasks/30.webp)
![Autopsy: Run Ingest Modules menu](images/digital-forensics-tasks/31.webp)
![Autopsy: ingest module selection](images/digital-forensics-tasks/32.webp)

- Identified Windows XP upgrade from Windows 98 via `boot.ini`, timestamped 19/08/2004 in `WindowsUpdate.log`.

![Autopsy: boot.ini showing Windows XP Professional](images/digital-forensics-tasks/33.webp)
![Autopsy: Windows Update log entry from August 2004](images/digital-forensics-tasks/34.webp)
![Autopsy: SAM registry listing the Mr. Evil user](images/digital-forensics-tasks/35.webp)
![Autopsy: Mr. Evil folder under Documents and Settings](images/digital-forensics-tasks/36.webp)

- Discovered "Mr. Evil" user in SAM registry and Documents and Settings, linked to Greg Schardt via `irunin.ini` keyword search.

![Autopsy: keyword hit for Greg Schardt in irunin.ini](images/digital-forensics-tasks/37.webp)

- Found penetration tools (Cain, NetStumbler, Ethereal) in Desktop’s "Tools" folder, indicating potential malicious activity.

![Autopsy: Tools folder on the Mr. Evil desktop](images/digital-forensics-tasks/38.webp)

- Extracted network details: IP (192.168.1.111), MAC (00:10:A4:93:3E:09) from configuration files.

![Autopsy: irunin.ini showing the LAN IP and MAC address](images/digital-forensics-tasks/39.webp)
![Autopsy: configuration file listing Xircom network cards](images/digital-forensics-tasks/40.webp)

- Used Timeline Viewer to confirm last system use on 27/08/2004 at 15:46:33 GMT.

![Autopsy: timeline showing last activity on 27 August 2004](images/digital-forensics-tasks/41.webp)

## Task 4: Intrusion Prevention with Fail2Ban

- Installed Fail2Ban on Target VM (Selah Tech) using `apt install fail2ban`.

![Kali terminal: installing Fail2Ban](images/digital-forensics-tasks/42.webp)

- Enabled and started Fail2Ban service (`systemctl enable fail2ban`, `systemctl start fail2ban`).

![Kali terminal: enabling and starting the Fail2Ban service](images/digital-forensics-tasks/43.webp)

- Copied `jail.conf` to `jail.local`, configured SSH jail (`enabled=true`, `maxretry=5`, `findtime=300`, `bantime=600`).

![Kali terminal: copying jail.conf to jail.local and restarting Fail2Ban](images/digital-forensics-tasks/44.webp)
![Default sshd jail section in jail.local](images/digital-forensics-tasks/45.webp)
![sshd jail with maxretry, bantime and findtime set](images/digital-forensics-tasks/46.webp)
![Fail2Ban status before the test, no banned IPs](images/digital-forensics-tasks/47.webp)

- Simulated brute-force SSH login attempts from Attacker VM, triggering IP ban after five failures.

![Target and attacker virtual machines running](images/digital-forensics-tasks/48.webp)
![Failed SSH logins from the attacker machine](images/digital-forensics-tasks/49.webp)

- Verified ban with `fail2ban-client status sshd`, confirming "Connection refused" on subsequent attempts.

![SSH connection refused after the ban](images/digital-forensics-tasks/50.webp)
![Fail2Ban status showing the attacker IP banned](images/digital-forensics-tasks/51.webp)

- Documented setup, configuration, and ban verification, highlighting Fail2Ban’s effectiveness against brute-force attacks.

| Step | Action Performed |
| --- | --- |
| Installation | apt install fail2ban |
| Service Configuration | systemctl enable/start fail2ban |
| Jail Configuration | Edited jail.local for [sshd] section |
| Parameters Applied | maxretry=5, findtime=300, bantime=600 |
| Attack Simulation | Five failed SSH logins from attacker VM |
| Result Verification | Banned IP confirmed using fail2ban-client |
