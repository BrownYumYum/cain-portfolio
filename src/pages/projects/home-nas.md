---
layout: ../../layouts/ProjectLayout.astro
title: "Running 11 containers on a two-bay NAS"
description: "Storage design, Intel Quick Sync playback, private networking, and service monitoring on my UGREEN NASync DXP2800."
category: "Home infrastructure"
---

# Running 11 containers on a two-bay NAS

My UGREEN NASync DXP2800 sits on my desk and runs file storage, backups, and Jellyfin. With two drive bays, an Intel N100, and 8 GB of DDR5, I had two practical questions to solve. How could I organize files without storing a second copy, and how could I use the integrated GPU when a playback device needed a different video format?

## Storage and playback

I mount the same media filesystem at a consistent path across four containers. That lets my library tools use hardlinks. A file can appear in two directories while both entries point to the same data on disk. I also keep application settings on persistent storage so I can recreate a container and retain its configuration.

For playback, I pass the N100’s integrated graphics devices into the Jellyfin container and configure Intel Quick Sync in Jellyfin. When a client needs a transcode, Jellyfin can use the GPU for supported decoding and encoding work.

## Private access and service monitoring

I use Tailscale for remote access and AdGuard Home for DNS filtering and local names. That distinction helps me troubleshoot. If a service opens by address but its local name fails, I know to check DNS before restarting the application.

Homepage gives me one place to open the services. Uptime Kuma checks their availability and alerts me when a monitored endpoint goes offline. I can then use the UGOS Pro Docker view to inspect individual containers.

![UGOS Pro shows all 11 containers in the Jellyfin project running.](/nas/docker-projects.png)

When I captured this view, all 11 containers in the media project were running. The NAS overview showed 13 running containers in total.
