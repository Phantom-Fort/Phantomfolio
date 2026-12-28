---
title: Cryptographic Controls Application
date: 2025-07-16
summary: A lab project: moving a web application from plain HTTP to TLS 1.3, and its passwords from plaintext to bcrypt.
notion: https://phantom-creates.notion.site/Cryptographic-Controls-Application-2329277f9fa380f1a415ef8fe46ee1be
---

## Objective

The Knob web application recently completed a thorough security assessment, including threat modelling, static and dynamic application security testing (SAST/DAST), and a comprehensive penetration test. Several security vulnerabilities were identified during this process. To enhance protection, cryptographic security controls will be implemented both at the application and server levels. An X.509 self-signed certificate will be generated using OpenSSL, then installed and configured on the web server to ensure all web traffic between the application and users is encrypted. Additionally, the application will be updated to resolve the issue of plaintext password storage by securely hashing all user passwords with a one-way cryptographic function before saving them to the database.

## System Architecture

![Network diagram of the lab with the web server in the DMZ](images/cryptographic-controls/01.webp)

## Tools and Software

- Wireshark
- PuTTY
- OpenSSL
- NGINX
- MySQL
- GitLab
- Bcrypt

## Creating a Self-Signed Certificate for the NGINX Server

Captured traffic on the “vmxnet3 ethernet adapter: student” using Wireshark.

![Wireshark interface selection](images/cryptographic-controls/02.webp)

Accessed the “theknob.com” web application in the Firefox browser.

![The Knob web application home page over HTTP](images/cryptographic-controls/03.webp)

Signed into the web application and then closed the tab.

On the Wireshark toolbar, the captured traffic was filtered using `http and ip.src==172.30.0.2 and ip.dst==172.31.0.10` in the Display Filter field to show only HTTP packets that were sent from the workstation to the Knob’s web server.

Checking the form data for the POST request in the filtered result revealed the login details in plain text.

![Wireshark showing the login form's email and password in plaintext](images/cryptographic-controls/04.webp)

This verifies the unimplemented cryptographic controls.

Used PuTTY to connect to The Knob's server via SSH.

![PuTTY session settings for the web server](images/cryptographic-controls/05.webp)

Generated a new key pair using this command:

```
sudo openssl req -nodes -x509 -days 365 -newkey rsa:2048 -keyout /etc/ssl/private/theknob.com.key -out /etc/ssl/certs/theknob.com.crt
```

Then filled the fields that followed.

![Generating the self-signed certificate with OpenSSL](images/cryptographic-controls/06.webp)

Displayed the summary of the newly generated certificate.

```
openssl x509 -noout -text -in /etc/ssl/certs/theknob.com.crt | more
```

![Summary of the generated X.509 certificate](images/cryptographic-controls/07.webp)

Generated the Diffie-Hellman parameters for key exchange.

![Generating Diffie-Hellman parameters](images/cryptographic-controls/08.webp)

Then modified the server configuration at `/etc/nginx/sites-available/default`

![NGINX configuration with the HTTPS redirect and TLS server block](images/cryptographic-controls/09.webp)

Added TLSv1.3, the X-Frame-Options header, redirection from HTTP to HTTPS, etc.

Then the server was restarted.

Connected to theknob.com on port 443 and then saved the output.

```
sudo openssl s_client -connect theknob.com:443 -tls1_3 > tls1_3Verification.txt
```

![OpenSSL client output for a TLS 1.3 connection](images/cryptographic-controls/10.webp)

Confirmed the connection uses TLSv1.3 in the output file

![Verification file showing TLSv1.3](images/cryptographic-controls/11.webp)

Verified the connection only uses TLSv1.3

![Connection refused when TLS 1.3 is disabled on the client](images/cryptographic-controls/12.webp)

Now that HTTPS is enabled, the connection needs to be tested on the browser.

![Certificate details viewed in Firefox](images/cryptographic-controls/13.webp)

To confirm the implemented TLSv1.3, traffic was captured using Wireshark on the interfacing network, and theknob.com was accessed and the login form was submitted again.
Reviewing the captured traffic under the TLSv1.3 protocol.

![Wireshark showing encrypted TLSv1.3 application data](images/cryptographic-controls/14.webp)

This confirmed encrypted communication over TLSv1.3

## Securing Users’ Passwords

Logged back into the web server via SSH using PuTTY. Signed into the MySQL server as root.

![Signing in to MySQL over SSH](images/cryptographic-controls/15.webp)

Accessed the users table and found that users’ information was stored in plain text.

![Users table with plaintext passwords](images/cryptographic-controls/16.webp)

Accessed the GitLab repository for theknob.com which stores the repository of all the files used in the web application and also runs the CI/CD pipeline.

![GitLab repository for the web application](images/cryptographic-controls/17.webp)

Deployed a new version of theknob.com web application.

And then created a new user on the application and confirmed the encrypted user information in the database.

![Users table with the new user's password hashed](images/cryptographic-controls/18.webp)

The existing users’ plain text passwords were hashed and manually updated using bcrypt.

![Generating a bcrypt hash with Python](images/cryptographic-controls/19.webp)
![Users table after updating a password with a bcrypt hash](images/cryptographic-controls/20.webp)
