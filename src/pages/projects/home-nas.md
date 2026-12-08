---
layout: ../../layouts/ProjectLayout.astro
title: "Home NAS & Jellyfin Media Server"
description: "How I use a UGREEN NASync DXP2800 for home storage, backups, and self-hosted media."
category: "Home infrastructure"
---

# Home NAS & Jellyfin Media Server

I use a UGREEN NASync DXP2800 as the storage server in my home lab. Keeping my files and media on a dedicated machine means I can use my development desktop for local AI work and still access my library when the desktop is off.

## How I use it

The NAS gives me a shared place on my home network for files and backups. It also runs Jellyfin. When I pick a movie on a playback device, Jellyfin serves it from the media library on the NAS. Both the files and the service that presents them live on the same machine.

## Hardware

The DXP2800 runs UGOS Pro on a four-core Intel N100 with 8 GB of DDR5 memory. The enclosure has two drive bays, two M.2 slots, and a 2.5 GbE network port.

## Where it fits in my AI lab

My [ORION Desktop project](/projects/orion-desktop) runs local models on my workstation. One use I’m exploring for the NAS is storing model files and agent logs so they have a home alongside the rest of my lab data.
