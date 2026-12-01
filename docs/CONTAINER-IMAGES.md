# Container Image Catalog

These are the image references currently used by the Compose files. The links
point to upstream project or container-source documentation; image publishers
may include additional base images and dependencies. Refer to the upstream
project's terms and notices before use or redistribution.

Most containers are optional. Remove services you do not need, or adapt their
Compose settings to your environment. The compact immersion path is Anki Desktop,
the self-hosted Anki Sync Server, Nagare, a media player/library, and optionally
Homepage. Acquisition and library-management services are not required to use
language-learning features.

## Anki and sync

| Compose image | Project / container source | Role |
|---|---|---|
| `chrislongros/anki-sync-server-enhanced:26.05` | [Enhanced Anki Sync Server source](https://github.com/chrislongros/anki-sync-server-enhanced) · [Docker Hub image](https://hub.docker.com/r/chrislongros/anki-sync-server-enhanced) | Self-hosted Anki collection sync, user accounts, backups, metrics, and dashboard. |
| `ghcr.io/someonesgon/anki-desktop-docker:latest` | [Anki Desktop Docker source](https://github.com/SomeonesGon/anki-desktop-docker) · [GHCR package](https://github.com/SomeonesGon/anki-desktop-docker/pkgs/container/anki-desktop-docker) | Browser-accessible Anki Desktop with the AnkiConnect, Anki Beacon, and Local Audio add-ons documented by that image. |

## Media, subtitles, and libraries

| Compose image | Project / container source | Role |
|---|---|---|
| `ghcr.io/syncyomi/syncyomi:latest` | [SyncYomi source](https://github.com/syncyomi/syncyomi) · [GHCR package](https://github.com/syncyomi/syncyomi/pkgs/container/syncyomi) | Reading progress synchronization. |
| `lscr.io/linuxserver/qbittorrent:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-qbittorrent/) · [container source](https://github.com/linuxserver/docker-qbittorrent) · [qBittorrent project](https://github.com/qbittorrent/qBittorrent) | Download client. Use only with content you are authorized to obtain. |
| `ghcr.io/meeb/tubesync:latest` | [TubeSync source](https://github.com/meeb/tubesync) · [GHCR package](https://github.com/meeb/tubesync/pkgs/container/tubesync) | Channel/playlist video organizer using yt-dlp. Use only where permitted. |
| `lscr.io/linuxserver/prowlarr:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-prowlarr/) · [container source](https://github.com/linuxserver/docker-prowlarr) · [Prowlarr project](https://github.com/Prowlarr/Prowlarr) | Indexer management. |
| `ghcr.io/flaresolverr/flaresolverr:latest` | [FlareSolverr source](https://github.com/FlareSolverr/FlareSolverr) · [GHCR package](https://github.com/FlareSolverr/FlareSolverr/pkgs/container/flaresolverr) | Optional proxy integration for supported indexers. |
| `lscr.io/linuxserver/sonarr:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-sonarr/) · [container source](https://github.com/linuxserver/docker-sonarr) · [Sonarr project](https://github.com/Sonarr/Sonarr) | TV library management. |
| `lscr.io/linuxserver/radarr:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-radarr/) · [container source](https://github.com/linuxserver/docker-radarr) · [Radarr project](https://github.com/Radarr/Radarr) | Movie library management. |
| `lscr.io/linuxserver/bazarr:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-bazarr/) · [container source](https://github.com/linuxserver/docker-bazarr) · [Bazarr project](https://github.com/morpheus65535/bazarr) | Subtitle organization. |
| `kanjieater/subplz:latest` | [SubPlz source](https://github.com/kanjieater/SubPlz) · [Docker Hub image](https://hub.docker.com/r/kanjieater/subplz) | Subtitle generation/synchronization and media automation. This Compose configuration requests an NVIDIA GPU. |
| `lscr.io/linuxserver/jellyfin:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-jellyfin/) · [container source](https://github.com/linuxserver/docker-jellyfin) · [Jellyfin project](https://github.com/jellyfin/jellyfin) | Self-hosted media playback. This Compose configuration requests an NVIDIA GPU. |
| `lscr.io/linuxserver/kavita:latest` | [LinuxServer image documentation](https://docs.linuxserver.io/images/docker-kavita/) · [container source](https://github.com/linuxserver/docker-kavita) · [Kavita project](https://github.com/Kareadita/Kavita) | Book, comic, and manga library. |
| `ghcr.io/advplyr/audiobookshelf:latest` | [Audiobookshelf source](https://github.com/advplyr/audiobookshelf) · [GHCR package](https://github.com/advplyr/audiobookshelf/pkgs/container/audiobookshelf) | Audiobook and podcast server. |
| `ghcr.io/pedro-revez-silva/shelfarr:latest` | [Shelfarr source](https://github.com/Pedro-Revez-Silva/shelfarr) · [GHCR package](https://github.com/Pedro-Revez-Silva/shelfarr/pkgs/container/shelfarr) | Book/audiobook request integration. |
| `ghcr.io/seerr-team/seerr:latest` | [Seerr source](https://github.com/seerr-team/seerr) · [GHCR package](https://github.com/seerr-team/seerr/pkgs/container/seerr) | Media discovery and request management. |

## Dashboard and supporting services

| Compose image | Project / container source | Role |
|---|---|---|
| `gotify/server:latest` | [Gotify server source](https://github.com/gotify/server) · [Docker Hub image](https://hub.docker.com/r/gotify/server) | Self-hosted push notifications. |
| `ghcr.io/bpwhelan/nagare:latest` | [Nagare source](https://github.com/bpwhelan/Nagare) · [GHCR package](https://github.com/bpwhelan/Nagare/pkgs/container/nagare) | Subtitle-based sentence mining and Anki card enrichment. |
| `ghcr.io/gethomepage/homepage:latest` | [Homepage source](https://github.com/gethomepage/homepage) · [GHCR package](https://github.com/gethomepage/homepage/pkgs/container/homepage) | Self-hosted service dashboard. |

## Version compatibility

Several image references use `latest`; the Anki sync server is pinned at `26.05`.
Upstream images can change independently. Review release notes before updating,
especially for Anki Desktop and the sync server, because their protocol versions
must remain compatible. Pin tested versions or digests if reproducible upgrades
are important for your deployment.
