---
title: "The Hidden Cache"
date: 2026-09-13
draft: false
ctf: "PwnSec CTF 2026"
category: "osint"
summary: "A dark web screenshot, a locked paste, and a geocache hunt across eight steps."
---

> I apologise in advance for the quick and hurried writeup. I got my Math Exams tomorrow but nevertheless.

## Problem Statement

A user named Ge0caching has been spotted posting suspicious content on the dark web. Intelligence suggests they're sharing an invitation link to a private channel where they and their network discuss their operations. Ge0caching is known for frequent international travel, an obsession with games of deception and hide-and-seek, and a passion for 360-degree photography. They document their activities extensively using specialized imaging equipment. Curiously, incidents and problems seem to follow them wherever they go.

Locate the onion address of the dark web page, gain access to Ge0caching's private channel, pinpoint their shared physical location and recover the Google location code, and identify their unique GAIA ID. Near that same location, another user has hidden a magnetic object to challenge Ge0caching to find it; track down the username of the person who hid it. Finally, identify the Innovative Educator, an individual with Chinese ties who constantly reposts Ge0caching's content and amplifies their work, especially the 360 photos.

The screenshot is your starting point — the investigation will take you across platforms.

Evidence:

![dark web listing posted by ge0caching, with a qr code](/assets/images/posts/the-hidden-cache/evidence.jpg)

-@S4LEM

## Step 1

> 1. Locate the onion address of the dark web forum.
>
> Answer format: the v3 onion address (56-character base32 hostname, without the .onion suffix)

This was fairly easy to solve. Simply reverse searching the image showed up several results. On going through them for a bit, and going through the pain of translating the Chinese (PSTD from Kaspersky) I found that it linked to a Chinese Dark Web Marketplace named `CHANG-AN`

Searching on the web for them led me to a blog, which eventually led me to a URL to their onion website - `cabyceogpsji73sske5nvo45mdrkbz4m3qd3iommf3zaaa6izg3j2cqd.onion`

Flag - `cabyceogpsji73sske5nvo45mdrkbz4m3qd3iommf3zaaa6izg3j2cqd`

*[+] Challenge completed at Sep 12, 2026 22:34*

## Step 2

> 2. Gain access to Ge0caching's private channel and recover its private channel ID.
>
> Answer format: numeric channel ID

This part was very easy. I just scanned the QR code in the given screenshot. And it led me to the Telegram channel - https://t.me/+dHwz6NOgzmwzOTJk

On joining, one could easily recover the channel ID from the address bar of the browser when using telegram web, which is what I did.

![the channel id in the telegram web address bar](/assets/images/posts/the-hidden-cache/channel-id.png)

I was greeted with this message there:

![message in the telegram channel saying the location is password protected](/assets/images/posts/the-hidden-cache/telegram.png)

Flag - `3997166089`

*[+] Challenge completed at Sep 12, 2026 22:39*

## Step 3

> 3. Pinpoint Ge0caching's shared physical location and recover the Google location code (Plus Code).
>
> Answer format: Google Plus Code Location

Okay, this was the fun part. My teammate(W KURO) hit me up with a Pastebin URL he found when he used sherlock on the username, Visiting the paste revealed a locked paste, asking for a password. From the above telegram password, I know the password format, but I didn't know what to look for.

Now it was like 1:30 AM in the night for me, I opened up an incognito window, and searched up ``"Ge0cacher" AND "IMGUR"`` on Google, Duckduckgo and Brave Search. I dont remember, but on the 7th or 8th page of one of the searches, we came across a geocache page where in the results we saw "User.." Clicking the URL revealed this cache.

From there I recovered the password - `GSW92Q:Ge0caching!`

![geocaching page listing the imgur username and password](/assets/images/posts/the-hidden-cache/geocache.png)

Using the password to unlock the paste revealed this:

![the unlocked paste with coordinates](/assets/images/posts/the-hidden-cache/paste.png)

```text
31.188764393829732, 121.46492938890808
Take a closer look.
```

Putting the URL into Google Maps opens up a location with the google plus code `5FQ7+GX3`

Flag - `5FQ7+GX3`

Geocache URL - https://www.geocaching.com/track/details.aspx?guid=02f7c1d3-62f3-4a92-bf72-6fb4cd663305

*[+] Challenge completed at Sep 13, 2026 02:02*

## Step 4

> 4. Identify Ge0caching's unique Google GAIA ID.
>
> Answer format: numeric GAIA ID

Searching up `"Ge0caching" "map"` showed me a result from sketchfab.

![sketchfab model crediting a 360 photo to ge0caching](/assets/images/posts/the-hidden-cache/sketchfab.png)

There I found a GMaps URL and this guy, who's handle is `patrick.young`. (Keep it in mind)

Going on the URL and scrolling for a bit in the photospheres, I saw GE0CACHING's photo sphere, and got to his google maps contributions page.

![google maps contributor page with the gaia id in the url](/assets/images/posts/the-hidden-cache/gaia-id.png)

This number in the URL is the GAIA ID.

Flag - `100123812762186637624`

*[+] Challenge completed at Sep 13, 2026 01:49*

## Step 5

> 5. Near that same location another user hid a magnetic object to challenge Ge0caching to find it. Recover the ID of that object.
>
> Answer format: object ID (text)

Again, fairly easy. Used the coordinates from the paste inside geocache's search box. Spawned there, started checking the caches. Found one which said magenetic in the description. Copied the ID, and boom.

Flag - `GCBMG1J`

*[+] Challenge completed at Sep 13, 2026 02:20*

## Step 6

> 6. Identify the username of the person who hid the magnetic object.
>
> Answer format: username

The details showed the username too. Easy again.

Flag - `tgfish01`

*[+] Challenge completed at Sep 13, 2026 02:17*

## Step 7

> 7. Identify the "Innovative Educator" — a contributor with Chinese ties who constantly reposts and amplifies Ge0caching's work, especially the 360 photos.
>
> Answer format: username

Remember above in the 4th Problem, when I came across the guy posting Ge0caching's 3D photospheres. The username of the guy (`patrick.young`) is the answer for this.

Flag - `patrick.young`

*[+] Challenge completed at Sep 13, 2026 01:47*

## Step 8

> 8. You've completed the whole investigation. Now claim your points. Take every answer you submitted in this group, in order (question 1 through 7), and concatenate them directly with no separators, spaces, or newlines, each answer written exactly as it was accepted (case-sensitive). The seal is the SHA-256 of that string.
>
> Flag: pwnsec{ sha256(answer1 + answer2 + ... + answer7) }

Welp, there it was. Hashed it using SHA256 and got the hash - `0daea837968404bf70782709613790bedd215864199d11fedb2d1c5e71eee46e`

Flag - `pwnsec{0daea837968404bf70782709613790bedd215864199d11fedb2d1c5e71eee46e}`

*[+] Challenge completed at Sep 13, 2026 02:24*

That's all eight. Most fun I've had with OSINT in a while, thanks to Ahmed for the challenge.
