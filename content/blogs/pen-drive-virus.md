---
title: "My mom's pen drive had a virus, and the virus had a virus"
date: 2026-12-24
draft: false
summary: "A broken Arch update, a folder that wasn't a folder, and a 2009 virus still going around in 2026."
tags: ["reverse engineering"]
---

This started with me breaking my own laptop.

I was updating Arch, quit the update in the middle and restarted. The kernel was gone. To fix it I needed to boot from an installation USB, which I didn't have, and to make one I needed a pen drive, which I also didn't have.

The only one I could find was my mom's. She's a teacher and uses it to carry files to and from work. She formats it every time it comes back anyway, so I figured nobody would miss anything if I wiped it. I plugged it in first, just to check there was nothing important on it.

There was a folder called Examination with a question paper in it, which made sense. Inside that folder was another folder, also called Examination. And inside that was a third thing called Examination, with a folder icon.

Except this one was called `Examination.exe`.

I have Windows set to always show file extensions, so I could see the `.exe`. With the default settings it would've looked like one more folder.

So obviously I kept it.

## I don't really do reversing

I'm a web person. Reverse engineering is not my thing, and my first attempt at this file didn't get very far. I could see that it closed a bunch of programs, that it copied itself onto USB drives, and that there were two Korean IP addresses inside it.

I also [uploaded it to VirusTotal](https://www.virustotal.com/gui/file/590c36511151dd162c4835feb5f27240df28ebdea9af77d7c544d9bc15468b1d), and it said nobody had ever submitted that file before me.

None of this fit together. It behaved like something from 2012, so how was I the first person to upload it? How did it have a name as relevant as "Examination", on a drive that had a question paper on it? Why would a virus with Korean IPs be on a teacher's pen drive in a small city in India? And if a worm is supposed to stay hidden, why was this one killing Microsoft Word in your face?

## The annoying one

The first thing in there is a small C++ program. Whoever wrote it left the function names in, so it pretty much explains itself:

```text
isDrive
DirectorySearch
KillProcessByName
```

It copies itself to `C:\WinShell\WinSeven.exe`, sets itself to start when you log in, and then does this forever. I've simplified it, but not by much:

```cpp
while (true) {
    KillProcessByName("iexplore.exe");
    KillProcessByName("firefox.exe");
    KillProcessByName("notepad.exe");
    KillProcessByName("regedit.exe");
    KillProcessByName("POWERPNT.EXE");
    KillProcessByName("WINWORD.EXE");

    if (isDrive(nextLetter))
        DirectorySearch(nextLetter);
}
```

There's no pause anywhere in that loop. If this is running, you can't use Word, and you'll definitely know something is wrong.

I'd assumed it also killed Windows Explorer and Chrome. It doesn't. `iexplore.exe` is Internet Explorer, and Chrome isn't in there at all. That tells you a bit about its age.

`DirectorySearch` is where the name "Examination" came from. I'd figured out that it picks names based on what's on the drive, and the code shows exactly how. For every folder on the pen drive, it puts a copy of itself inside with the same name as that folder. So a drive with these two folders on it would end up like this:

```text
Examination\          ->  Examination\Examination.exe
Holiday Homework\     ->  Holiday Homework\Holiday Homework.exe
```

Add a folder icon, let Windows hide the `.exe`, and people will spread it for you. It's a dumb trick and I kind of respect it.

It's also a bit broken. It goes through the drive letters starting from A, but it never checks Z. The loop looks roughly like this:

```cpp
char letter = 'A';

while (true) {
    check(letter);
    letter++;

    if (letter == 'Z')
        letter = '<';
}
```

After checking Y, the letter becomes Z, and it resets right there before Z gets a turn. It doesn't even go back to A. It goes back to `<`, which is five characters before A, so on every round after the first it also looks for drives called `<`, `=`, `>`, `?` and `@`. Those can't exist, so nothing happens. I can't know what the author was thinking, but it looks like a bug to me. If your pen drive somehow shows up as Z:, this worm won't touch it.

This worm is known. Microsoft calls it Dumpy, and the earliest mention I found is [their page from April 2013](https://www.microsoft.com/en-us/wdsi/threats/malware-encyclopedia-description?Name=Worm%3AWin32%2FDumpy.A). [Trend Micro's write-up from December 2013](https://www.trendmicro.com/vinfo/us/threat-encyclopedia/malware/worm_dumpy.ab) lists the same `WinSeven.exe` path.

But there were no IP addresses anywhere in its code. There was no networking in it at all.

## The virus inside the virus

A [Windows program](https://learn.microsoft.com/en-us/windows/win32/debug/pe-format) has an entry point, which is the address where it starts running. Normally that's in a section called `.text`, where the code lives. In this file it was in `.rsrc`, which is where icons and other resources go.

Code has no business starting there. The worm had been infected by something else.

The second one is a file infector. It sticks itself onto the end of a normal program and changes the entry point so that it runs first. When it's done, it starts the original program, so everything seems to work as usual. In this case the "normal program" just happened to be another piece of malware.

It's also nothing like the first one. This is the quiet one:

- It installs itself as `svchost.exe`, a real Windows process name, but in `System32\inf` where the real one doesn't live.
- It runs as a service called "Windows Event Check", which sounds boring enough that nobody would question it.
- It adds itself to the firewall's allowed list.
- It waits for you to plug in a USB drive, gives it 30 seconds, and then infects nearly every 32-bit `.exe` on it.

And this is where the IPs were. It sends a tiny message to them, and if something answers, it connects back and asks for work. The work is a link to a program, which it downloads and runs. So whoever controlled that server could put anything they wanted on your computer.

My question about why a worm would be so loud had a simple answer. I was looking at two different programs. One was loud, and the other was hiding behind it.

## So, North Korea?

Sadly, no. The IPs are `121.254.231[.]246` and `121.254.231[.]247`, and [that range](https://bgp.he.net/net/121.254.128.0/17) is registered to a data centre company in South Korea. That only tells you where a server was. It could've been rented or hacked, and it says nothing about who wrote the virus.

My favourite detail is that the author got their own loop wrong. The code adds one to the address *before* sending instead of after, so it skips `.246` completely and messages `.247` and `.248`. It's had an off-by-one bug since 2009.

I didn't contact the servers, so I don't know if anything is still there.

## Sixteen years old

To run the original program, the infector has to save some of what it changed. That also means you can use what it saved to pull the two apart again.

I looked up the extracted infector on VirusTotal. This one was not new:

| | Full file | Infector |
| :--- | :--- | :--- |
| First seen | Sep 2026 | May 2010 |
| Detected by | [61/70](https://www.virustotal.com/gui/file/590c36511151dd162c4835feb5f27240df28ebdea9af77d7c544d9bc15468b1d) | [64/72](https://www.virustotal.com/gui/file/6da889e63468f102fd7a57edef76aa207e58477467b3351f05465fcd3f28fa2c) |

Its build date says 31 December 2009. Build dates can be faked, but with a first submission in May 2010, I believe it. Depending on which antivirus you ask, it's called [Capsfin](https://www.microsoft.com/en-us/wdsi/threats/malware-encyclopedia-description?Name=Virus%3AWin32%2FCapsfin.A), Comrerop or Dzan.

They can't agree on the full file either. Microsoft says it's Dumpy, which is the worm. ESET says it's Comrerop, which is the infector. They're both right, they're just each naming a different half.

That explains why I was the first to upload it. Both viruses were old and well known. This exact combination of the two wasn't.

## How did it end up here?

I can't prove this part, but my best guess is that nobody targeted anyone. At some point both of them met on the same computer or the same pen drive, and the infector did what it does to any `.exe`. From then on they travelled together. Every time the worm copied itself into a new folder, it carried the infector along.

After that, all it needs is shared computers and people passing pen drives around. Workplaces have plenty of both. Nobody has to be running it anymore. The people who made these could've forgotten about them ten years ago.

## If you use shared pen drives

- Turn on file extensions in Windows. In File Explorer, it's under View > Show > File name extensions. That's how I spotted this one.
- If a "folder" has `.exe` at the end, don't open it.
- Look for a `C:\WinShell` folder, or a service called `eventchk` ("Windows Event Check"). If you find either one, back up your documents but not your programs, and reinstall Windows.
- Formatting the pen drive doesn't fix the computer that infected it. It'll just come back the next time you plug it in.

If you want to look these up yourself, here are the SHA-256 hashes, linked to their VirusTotal scans:

- The file I found: [`590c36511151dd162c4835feb5f27240df28ebdea9af77d7c544d9bc15468b1d`](https://www.virustotal.com/gui/file/590c36511151dd162c4835feb5f27240df28ebdea9af77d7c544d9bc15468b1d)
- The infector inside it: [`6da889e63468f102fd7a57edef76aa207e58477467b3351f05465fcd3f28fa2c`](https://www.virustotal.com/gui/file/6da889e63468f102fd7a57edef76aa207e58477467b3351f05465fcd3f28fa2c)

I only wanted to reinstall a kernel.
