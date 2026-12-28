---
title: Cymbal Bank Cloud Security Breach Report
date: 2025-08-06
summary: A practice incident report on a simulated cloud breach at a fictional company.
notion: https://phantom-creates.notion.site/Cymbal-Bank-Cloud-Security-Breach-Reports-2479277f9fa38097a67bf35b67b08d0e
---

> **This is a training exercise.** Cymbal Bank and Cymbal Retail are fictional companies used in Google Cloud training. No real company, customers or card data are involved.

## Executive Summary

The security team detected unusual activity within the cloud systems. Further investigation into this activity quickly reveals that the company has suffered a massive security breach across its applications, networks, systems, and data repositories. Attackers gained unauthorized access to sensitive customer information, including credit card data and personal details.

The incident involved the infection of one of the application VMs by malware. The infected VM had SSH and RDP services enabled, with a public IP allowing the attacker to establish a connection through those ports.

It was discovered that the VM instance was created with the default service account, which had full access to cloud APIs. This configuration, combined with potentially excessive IAM roles assigned to user(s) accessing the instance, posed a risk of privilege escalation.

Subsequently, the attacker exploited the compromised machine to gain access to the service account's managed user key. This allowed them to further escalate the attack and target other services. Specifically, the attacker leveraged the compromised user credentials to exfiltrate unencrypted credit card information.

During the course of the attack, the perpetrators identified a storage bucket with public access enabled from the internet. Moreover, the bucket had fine-grained access control, allowing the use of both IAM and ACLs at both the bucket and individual object levels.

## What Happened?

Cymbal Retail's cloud environment was compromised, exposing credit card information (card numbers, user names, locations). The security team detected unusual activity, investigated, and analyzed logs to assess the breach's scope and impact.

## Who Was Involved?

The perpetrator remains unidentified despite forensic analysis by Cymbal Retail's security team.

## When Did It Happen?

The exact timing is still under forensic investigation.

## Where Did It Happen?

The breach occurred in Cymbal Retail's cloud environment, affecting multiple cloud resources.

## Why Did It Happen?

A malicious actor exploited vulnerabilities in an insecurely configured firewall, storage bucket, and virtual machine (VM). The VM (cc-app-01) had a public IP address, open SSH/RDP ports, and a default service account with full API access, enabling unauthorized access. Malware infection and privilege escalation allowed the attacker to access BigQuery and exfiltrate data via a publicly accessible storage bucket.

## Timeline

1. **Initial Compromise**: Attacker identified open SSH/RDP ports on VM cc-app-01.
1. **Unauthorized Access**: Brute-force attack compromised weak credentials via open ports.
1. **Malware**: Attacker infected VM with malware for persistence.
1. **Privilege Escalation**: Compromised user-managed service account key, gaining broader access.
1. **Targeting BigQuery**: Used compromised credentials to access sensitive customer data in BigQuery.
1. **Data Exfiltration**: Exfiltrated non-encrypted credit card data via a publicly accessible storage bucket.

## Investigation

A comprehensive investigation revealed:

1. **Malware Infection**: Forensic analysis identified malware on VM cc-app-01, providing insights into the attacker's techniques.
1. **Unauthorized Access**: Attacker exploited open RDP/SSH services, confirmed by access logs and network traffic analysis.
1. **Privilege Escalation**: Attacker used compromised VM to escalate privileges via user and service account credentials, accessing BigQuery.
1. **Data Exfiltration**: Non-encrypted credit card data was exfiltrated using a public storage bucket.

## Response and Remediation

### Containment and Eradication Measures

- Shut down and deleted infected VM cc-app-01.
- Disabled public access to the storage bucket.
- Restricted firewall rules to limit SSH/RDP access to internal IP range (35.235.240.0/20).
- Removed compromised user and service account credentials.
- Enabled firewall and bucket logging.

### Recovery Measures

- Created new VM (cc-app-02) from a trusted snapshot with private IP and secure boot.
- Implemented uniform bucket-level access control for consistent permissions.
- Restricted API access for new VM, avoiding default service accounts.
- Conducted system-wide scans to ensure no residual malware remained.

## Vulnerabilities and Remediation

### Storage Bucket

| Severity | Vulnerability | Compliance Rule | Remediation Actions |
| --- | --- | --- | --- |
| High | Public bucket ACL | Buckets should not be anonymously/publicly accessible | Removed public access, implemented uniform bucket-level access control |
| Medium | Bucket policy only disabled | N/A | N/A |
| Low | Bucket logging disabled | N/A | Enabled bucket logging |

### Virtual Machine (VM)

| Severity | Vulnerability | Compliance Rule | Remediation Actions |
| --- | --- | --- | --- |
| High | Public IP address | VMs should not have public IPs | Shut down/deleted cc-app-01, created cc-app-02 with private IP and secure boot |
| Medium | Compute secure boot disabled | N/A | Enabled secure boot on new VM |
| Medium | Default service account used | N/A | Configured new VM without default service account |
| Medium | Full API access | Instances should not use default service account with full API access | Restricted API access on new VM |
| Low | Malware: bad domain | N/A | Conducted system-wide malware scans |

### Firewall

| Severity | Vulnerability | Compliance Rule | Remediation Actions |
| --- | --- | --- | --- |
| High | Open SSH port | Rules should not allow connections from all IPs on port 22 | Restricted SSH to internal IP range (35.235.240.0/20) |
| High | Open RDP port | Rules should not allow connections from all IPs on port 3389 | Restricted RDP access |
| Medium | Firewall rule logging | Logging should be enabled | Enabled firewall logging |

## Recommendations

1. **Implement Least Privilege Access**: Enforce strict role-based access controls (RBAC) for all cloud resources, ensuring service accounts and users have minimal permissions required for their tasks.
1. **Enable Comprehensive Logging and Monitoring**: Activate logging across all cloud resources (buckets, VMs, firewalls) and integrate with a SIEM system for real-time threat detection.
1. **Conduct Regular Security Assessments**: Perform periodic vulnerability scans and penetration testing to identify and address misconfigurations before exploitation. This measure helps uncover vulnerabilities before malicious actors exploit them.
1. **Enforce Strong Authentication**: Mandate multi-factor authentication (MFA) and strong password policies for all accounts to prevent brute-force attacks.
