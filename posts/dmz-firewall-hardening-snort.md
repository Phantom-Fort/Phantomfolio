---
title: Firewall Hardening and IDPS Deployment in a Simulated DMZ Environment
date: 2025-07-17
summary: A lab project: tightening pfSense rules around a DMZ, adding Snort, then attacking the network to check that both hold.
notion: https://phantom-creates.notion.site/Firewall-Hardening-and-IDPS-Deployment-in-a-Simulated-DMZ-Environment-2339277f9fa3804d9358e1b04e0a189b
---

## Project Overview

This project focuses on designing, configuring, and securing a demilitarized zone (DMZ) using **pfSense firewall** and **Snort intrusion detection and prevention system (IDPS)**. The simulation involves a full cycle of vulnerability analysis, firewall rule tuning, and IDPS deployment within a segmented network.

The project reflects real-world security operations practices, particularly how overly permissive firewall rules can be exploited, and how security devices like Snort can be strategically placed and configured to mitigate such threats.

## Objectives

- Understand and demonstrate the role of firewalls within a network security architecture.
- Identify and correct insecure firewall configurations that allow unwanted traffic.
- Configure Snort as a Network Intrusion Detection System (NIDS) on a DMZ interface.
- Monitor, detect, and respond to suspicious traffic using Snort.
- Evaluate the effectiveness of updated firewall and intrusion detection configurations using **Kali Linux**, **Nmap**, and **Netcat**.

## Network Topology

The virtual environment consists of the following machines:

- `vWorkstation`: Analyst workstation for SSH, browser access, and Nmap scans.
- `WebServer01`: A public-facing web server inside the DMZ.
- `WebServer02`: Main web server.
- `pfSense`: Acts as the central firewall and IDPS platform.
- `Kali`: Used as the attacker and testing machine.

![Network diagram: vWorkstation and WebServer02 on the LAN, WebServer01 in the DMZ, pfSense between them and the internet](images/dmz-firewall-hardening-snort/01.webp)

## Tools and Software

- **pfSense**: Open-source firewall and router software.
- **Snort**: Open-source network intrusion detection/prevention system (NIDS/NIPS).
- **Nmap**: Network scanning and reconnaissance tool.
- **Netcat**: Networking utility for reading/writing over TCP or UDP.
- **SSH**: Secure remote terminal access.

## Project Tasks & Implementation

### Phase 1: Firewall Misconfiguration Analysis

**Review Existing Rules**: Inspected permissive rules that exposed internal services to the DMZ or public interfaces.

![pfSense dashboard](images/dmz-firewall-hardening-snort/02.webp "pfSense dashboard")
![pfSense firewall rules for the WAN interface showing the set rule for port 80](images/dmz-firewall-hardening-snort/03.webp "pfSense firewall rules for the WAN interface showing the set rule for port 80")

Checking the set rule by editing the NAT rule on the edit page revealed that the NAT rules on the WAN interface allow one public-facing IP address to forward services to multiple ports on the same system on an internal DMZ IP address. This minimizes the external attack surface.

![pfSense NAT rule on the WAN interface for port 80](images/dmz-firewall-hardening-snort/04.webp "pfSense NAT rule on the WAN interface for port 80")

Then the other interfaces were reviewed, such as the LAN and the DMZ.

![pfSense firewall rules for the LAN interface](images/dmz-firewall-hardening-snort/05.webp "pfSense firewall rules for the LAN interface")

Each rule has a green checkmark, which indicates that they all allow traffic that matches their configuration pattern to pass. The first rule prevents router administrators from configuring the other rules in a way that could lock them out of the pfSense webGUI. The second and third rules allow all outbound traffic from systems with IPv4 and IPv6 addresses, respectively, on the LAN network.

![pfSense firewall rules for the DMZ interface](images/dmz-firewall-hardening-snort/06.webp "pfSense firewall rules for the DMZ interface")

Each rule has a green checkmark, which indicates that they all allow traffic that matches their configuration pattern to pass. The first rule (Destination: This Firewall) allows use of the ICMP protocol (such as ping) to the firewall. The second and third rules allow any traffic on port 80 or 22, respectively, that originates from the DMZ network (172.31.0.0/24) to pass through the DMZ interface and continue to any destination (represented by the asterisk [*] in the Destination column).

A key takeaway in router interface configuration is that it’s all about where the traffic is coming from. All rules are processed on the interface they enter through, not exit through. The WAN interface should prevent illegitimate internet traffic from entering the DMZ. The DMZ interface should prevent illegitimate DMZ traffic from entering the internal LAN or WAN (leaving the company network and going to the internet). The LAN interface should prevent illegitimate traffic from leaving the LAN.

The current DMZ configuration perpetuates improper **network segmentation**. Devices on the LAN should be able to access the DMZ, but the DMZ should not be able to access the LAN (except in carefully orchestrated situations specified by an ISML, but that does not apply to Secure Labs on Demand’s needs). Although no rule exists on the WAN interface to give a threat actor a direct route to any internal LAN systems, that person could pivot into the LAN through port 80 or 22 if he or she compromises a DMZ system.

This is an issue that needs to be addressed.

A new rule was added to the DMZ, with the following settings as shown in the images that follow.

![Newly added rule config (1)](images/dmz-firewall-hardening-snort/07.webp "Newly added rule config (1)")
![Newly added rule config (2)](images/dmz-firewall-hardening-snort/08.webp "Newly added rule config (2)")

The newly added rule will be disabled for now, to show proof of concept during the pentest for both instances: when set and when not set.

![Image showing newly applied and disabled rule with the 'X' icon](images/dmz-firewall-hardening-snort/09.webp "Image showing newly applied and disabled rule with the 'X' icon")

### Phase 2: Snort IDPS Configuration

Failing to detect intrusions like those simulated by a Red Team can have serious consequences. That’s why modern cybersecurity relies on **Defense-in-Depth (DiD)** strategies—layered defenses including tools like NIDS, HIDS/HIPS, WAF, and EDR. In this project, we deployed **Snort** as a **Network Intrusion Detection and Prevention System (NIDPS)** on a **pfSense firewall**, which runs on a virtualized environment. Snort can operate in:

- **Sniffer Mode** – Live traffic monitoring
- **Packet Logger Mode** – Traffic is saved to logs
- **IDS Mode** – Traffic is inspected against rule sets, and alerts are triggered on suspicious activity

This setup enables real-time detection and response to network threats.

**Snort Installation & Setup**: Configured Snort on the DMZ interface via pfSense.

In this setup, **Snort VRT**, **GPLv2 Community**, and **Emerging Threats (ET) Open** rules are all enabled:

- **Snort VRT**: Enabled via Oinkmaster code for free registered rules (30+ days old), maintained by **Talos**.
- **GPLv2 Rules**: Also from **Talos**, enabled for additional community-based detection.
- **ET Open Rules**: Daily-updated advanced threat rules from **Proofpoint**, covering zero-days and reducing false positives.

These rulesets form a solid base for network threat detection in this lab environment.

![Snort configuration via pfSense (1)](images/dmz-firewall-hardening-snort/10.webp "Snort configuration via pfSense (1)")

Confirmed the rules update interval is set to never and also in the general settings the Remove Blocked Hosts interval is set to 1 hour as shown in the image below.

![Snort configuration via pfSense (2)](images/dmz-firewall-hardening-snort/11.webp "Snort configuration via pfSense (2)")

Proceeded to add a Snort interface.

![Adding a DMZ interface to Snort](images/dmz-firewall-hardening-snort/12.webp "Adding a DMZ interface to Snort")

Disabled checksum check as this is a test network and not a production environment.

![Disabled checksum check](images/dmz-firewall-hardening-snort/13.webp "Disabled checksum check")

Then saved the settings, leaving all else as default.

![Image showing added DMZ Snort interface](images/dmz-firewall-hardening-snort/14.webp "Image showing added DMZ Snort interface")

In the “Services / Snort / Interface Settings / DMZ – Categories” screen, the IPS policy was set to balanced and the emerging scan rules were enabled.

![IPS policy set to balanced](images/dmz-firewall-hardening-snort/15.webp "IPS policy set to balanced")

The Snort interface was then enabled afterwards.

![Snort interface enabled](images/dmz-firewall-hardening-snort/16.webp "Snort interface enabled")

### Phase 3: Threat Simulation & Validation

**Simulated Reconnaissance & Attacks**:

Used **Nmap** from Kali to scan the DMZ and internal network.

![Nmap scan on DMZ](images/dmz-firewall-hardening-snort/17.webp "Nmap scan on DMZ")

Connected to the DMZ `WebServer01` via SSH, then checked the routing table.

![Webserver01 routing table](images/dmz-firewall-hardening-snort/18.webp "Webserver01 routing table")

The last two lines of output reveal key info:

- The **DMZ IP** of `WebServer01` is `172.31.0.10`.
- The subnet `172.30.0.0/24`, just above it, likely points to the internal **LAN** behind `pfSense`.

This confirms that attackers can quickly map the network and identify the internal LAN—a critical finding for Blue Team awareness.

Used **Netcat** to attempt unauthorized connections.

![Netcat attempt at unauthorized connection](images/dmz-firewall-hardening-snort/19.webp "Netcat attempt at unauthorized connection")

**SSH Tunneling to Internal Resource**

The following command was used to create an SSH tunnel through `WebServer01`:

```
ssh -L 127.0.0.1:80:172.30.0.20:80 user@202.20.1.10
```

This sets up a **local port 80** on your machine that forwards traffic to the **internal host** `172.30.0.20:80` via the jump host (`WebServer01`).

This then allowed access to the project's GitLab.

![Forwarded http traffic from target](images/dmz-firewall-hardening-snort/20.webp "Forwarded http traffic from target")

**Alert Verification**:

- Verified Snort logs for **Attempted Information Leak**.

![Attempted Information Leak alert log](images/dmz-firewall-hardening-snort/21.webp "Attempted Information Leak alert log")

Enabled the DMZ firewall rule that was created earlier in this project.

And then modified some logging functions.

![DMZ enabled](images/dmz-firewall-hardening-snort/22.webp "DMZ enabled")

The applied security was then verified on the attack machine (Kali).

Restored the SSH tunnel and then tried to access the `http://localhost` server again, but it kept timing out, proving a well-implemented DMZ.

![SSH tunnel showing timed out connections](images/dmz-firewall-hardening-snort/23.webp "SSH tunnel showing timed out connections")

Carried out an aggressive Nmap scan again on the public-facing WebServer01.

On the first attempt, the scan was successful, but on the second attempt the Snort interface seems to have logged the scan and then blocked future activities from that host.

![Aggressive scans on the target public IP](images/dmz-firewall-hardening-snort/24.webp "Aggressive scans on the target public IP")

Checking the firewall logs on the webserver revealed the logs from multiple attempts from the attack machine.

![Firewall logs showing 'deny DMZ to LAN' logs](images/dmz-firewall-hardening-snort/25.webp "Firewall logs showing 'deny DMZ to LAN' logs")

The second Nmap scan was blocked by the Snort interface, as verified in the blocked hosts section of the Snort service.

![Blocked hosts on the Snort interface](images/dmz-firewall-hardening-snort/26.webp "Blocked hosts on the Snort interface")

This project successfully demonstrated the design, configuration, and securing of a DMZ using pfSense and Snort. By analyzing and correcting permissive firewall rules, configuring Snort as a NIDS on the DMZ interface, and simulating attacks with Kali Linux tools (Nmap, Netcat), the setup effectively detected and blocked malicious traffic. Key outcomes include enhanced network segmentation, robust firewall and NAT rule implementation, and real-time threat detection, showcasing critical skills in network security and blue team operations.

## Deliverables

All tasks were documented with detailed screenshots and explanations:

- **Port Forwarding Rule (WebServer01)**
- **Initial & Final DMZ Rulesets**
- **Snort Interface Configuration**
- **Balanced Policy Setup**
- **Suppression List Additions**
- **Nmap/Netcat Attack Simulations**
- **Snort Alert Validation**
- **Blocked Hosts Logs**
- **GitLab Access Confirmation**

## Outcome & Reflection

This project effectively demonstrates core competencies in:

- Network segmentation
- Firewall and NAT rule configuration
- Detection and response to malicious traffic
- Use of open-source IDPS tools in real-world scenarios

By simulating attacks and observing Snort’s detection and blocking capabilities, I gained hands-on experience with **network-based threat detection** and **firewall defense tactics**, which are vital skills for any security operations or blue team role.
