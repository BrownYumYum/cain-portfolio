---
layout: ../../layouts/ProjectLayout.astro
title: "Inside my 11-container media server"
description: "How I run media requests, library management, playback, private networking, and monitoring on a two-bay UGREEN NAS."
category: "Home infrastructure"
---

# Inside my 11-container media server

When someone wants to watch a movie, they can request it in Seerr and play it in Jellyfin. Between those two interfaces, my UGREEN NASync DXP2800 runs the services that manage the catalog, handle transfers, and organize the files. I manage the media stack as one Docker Compose project on UGOS Pro, alongside the NAS’s file storage and backups.

![UGOS Pro lists the Jellyfin project with 11 of 11 containers running and a separate Firefox project with one running container.](/nas/docker-projects.png)

At the time of capture, UGOS Pro showed all 11 containers in the media project running and 13 running across the NAS. The host has an Intel N100 and 8 GB of DDR5 memory.

## From request to playback

- **Requests and catalog management.** Seerr provides the request interface. Radarr manages movies and Sonarr manages TV series. Prowlarr centralizes indexer management, with FlareSolverr declared as a startup dependency.
- **Transfers and imports.** qBittorrent handles transfers. I mount the same media directory at the same path in qBittorrent, Radarr, Sonarr, and Jellyfin. A file written by the download client can be found at the same location by the library managers. Jellyfin can then read the organized library.
- **Playback.** Jellyfin serves the media to playback devices. I pass the Intel graphics devices through to its container so hardware acceleration is available when a client needs a transcode.

## Two different network jobs

I run qBittorrent in Gluetun’s network namespace. That ties the download client’s network connection to the VPN container while letting Jellyfin serve viewers on its own connection. Gluetun is referenced from outside the 11-service Compose file.

Remote access has a different job. Tailscale runs on the host network and is configured to advertise a subnet route for access through my private network. AdGuard Home handles DNS filtering and has its own Docker network with a fixed internal address.

## Operating the stack

Homepage gives me one dashboard for the services, and Uptime Kuma gives me a place to monitor availability. Configuration is stored outside the containers, so I can recreate them and retain their settings. Each service has an automatic restart policy that also respects a manual stop.

That separation matters during troubleshooting. If an existing movie plays but a new title never appears, I can follow the request, transfer, and import stages individually before looking at Jellyfin’s playback settings.
