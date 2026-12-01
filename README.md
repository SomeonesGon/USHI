# USHI - Language Immersion Server

A self-hosted Docker Compose setup for building a personal, language-immersion
workflow from media that you are authorized to use. It combines media playback,
subtitle tools, sentence mining, and Anki reviews with a customizable Homepage
dashboard.

This clean setup branch contains portable Compose files and generic configuration
templates. It does not contain application databases, account profiles, credentials,
downloaded media, or the previous operator's service state.

## What the setup provides

| Purpose | Services | Example use |
|---|---|---|
| Media playback | Jellyfin, Audiobookshelf, Kavita | Listen to audiobooks and watch or read material in your target language |
| Subtitle workflow | Subplz, Bazarr | Generate draft subtitles or manage subtitle files |
| Sentence mining | Nagare, Anki Desktop, AnkiConnect | Review extracted sentences and create cards in your own Anki collection |
| Study sync | Anki Sync Server | Synchronize your own Anki accounts and collections |
| Library organization | Sonarr, Radarr, Prowlarr, qBittorrent, TubeSync, Shelfarr, Seerr | Organize content from sources you are authorized to access |
| Dashboard | Homepage | Open services through a dark, language-learning-oriented dashboard |
| Supporting tools | Gotify, Syncyomi, FlareSolverr | Notifications, reading synchronization, and optional indexer support |

Most containers are optional. You can remove or adapt services to match your own
workflow; this repository's default configuration is a fully self-hosted home
setup intended for a trusted LAN or private Tailscale network. It does not depend
on AnkiWeb sync or a hosted Anki sync provider.

For the bundled Anki/Yomitan/Nagare workflow, see
[Anki, Yomitan, and Nagare integration](docs/ANKI-INTEGRATION.md). For the image
catalog and upstream project links, see [Container images](docs/CONTAINER-IMAGES.md)
and [Third-party notices](THIRD-PARTY-NOTICES.md). The project license and its
scope are in [LICENSE](LICENSE).
For host, bridge-network, and container-to-container addressing, see
[Docker networking](docs/NETWORKING.md).

## Requirements

- Linux host recommended; Docker Engine with Docker Compose v2.
- Enough disk space for your own media and service state.
- A host user whose numeric UID and GID can write to the configured storage paths.
- An NVIDIA GPU and compatible NVIDIA Container Toolkit only if using GPU features.
- A trusted LAN or private VPN for administration. Several web interfaces are not
  designed to be exposed directly to the public internet.

Check Docker Compose before continuing:

```sh
docker compose version
```

## Clean installation

Run these commands from the repository root.

### 1. Create and edit the local environment file

```sh
cp .env.example .env
```

Edit `.env` before starting anything:

- Set `PUID` and `PGID` to the host account that should own files created by the
  containers (`id -u` and `id -g`).
- Choose absolute, writable `DOWNLOADS_ROOT` and `MEDIA_ROOT` directories. The
  example uses `/srv/language-immersion`; replace it if that path does not suit
  your host. These values override the neutral Compose fallback paths.
- Set `LOCAL_IP` to the server's LAN address and `TAILSCALE_IP` to its Tailscale
  address. If you do not use Tailscale, set it to an address you control and do not
  expose services through it.
- Replace every example password with unique, strong credentials. Anki sync users
  use the `username:password` format.
- Change published ports if another application already uses them.
- Set `HOMEPAGE_ALLOWED_HOSTS` to the hostnames and ports you use to access
  Homepage. Do not leave a wildcard allow-list on an untrusted network.

Create the host media directories and grant the configured account access. For
example, after editing `.env` to the shown `/srv` paths:

```sh
sudo mkdir -p /srv/language-immersion/downloads
sudo mkdir -p /srv/language-immersion/media/{Movies,Shows,Anime,Videos,images,Books,Audiobooks,Music}
sudo chown -R "$(id -u):$(id -g)" /srv/language-immersion
```

If `DOWNLOADS_ROOT` and `MEDIA_ROOT` are different locations, create each path
separately and apply ownership to both. The Compose files bind-mount these host
directories; the directories must exist before container startup.

### 2. Check the resolved Compose configuration

```sh
docker compose --env-file .env -f anki-stack/docker-compose.yml config
docker compose --env-file .env -f media-stack/docker-compose.yml config
```

Review the output before deployment. It includes resolved paths and environment
values; do not paste it into public logs or issues.

### 3. Create the shared Docker network

Both stacks join the external network named by `DOCKER_NETWORK_NAME`:

```sh
docker network inspect anki-network >/dev/null 2>&1 || docker network create anki-network
```

If you changed `DOCKER_NETWORK_NAME`, use that same value in the network command.

### 4. Start the services

```sh
docker compose --env-file .env -f anki-stack/docker-compose.yml up -d
docker compose --env-file .env -f media-stack/docker-compose.yml up -d
```

Check status and logs:

```sh
docker compose --env-file .env -f anki-stack/docker-compose.yml ps
docker compose --env-file .env -f media-stack/docker-compose.yml ps
docker compose --env-file .env -f media-stack/docker-compose.yml logs --tail=100
```

The first launch creates fresh service configuration in `config/`. Each service's
first-run wizard, admin account, and API keys must be configured by you; the clean
branch intentionally contains no preconfigured user accounts.

## Configure the Homepage

Homepage is at `http://<server-address>:3002` by default. The project keeps its
dark custom layout, card styling, original ASCII study illustration, dashboard
sections, and LOCALHOST / TAILSCALE / LAN access switcher in `config/homepage/`.

The Homepage cards use the ports in `.env`. The switcher also needs correct
`LOCAL_IP` and `TAILSCALE_IP` values. Whenever you change the ports, allowed hosts,
or IP addresses, recreate Homepage so Docker passes the new environment values to
the container:

```sh
docker compose --env-file .env -f media-stack/docker-compose.yml up -d --force-recreate homepage
```

The Audiobook Collection card is an optional static page. The
`Tmw Audiobook Collection/` directory is intentionally empty in this branch.
Place your own legally obtained HTML, index, and data files there if you want to
use that card. Do not add media or third-party collections to Git.

Some Homepage cards refer to optional services that are not included in these
Compose stacks (for example, an external Gitea instance). Remove or customize
those cards in `config/homepage/services.yaml` if you do not run those services.

## Build a language-immersion routine

1. **Choose comprehensible, authorized material.** Start with audio or video that
   is understandable enough to follow, and keep source files in the appropriate
   `MEDIA_ROOT` library directory.
2. **Listen or watch actively.** Use Jellyfin for video and Audiobookshelf for
   spoken-word material. Read ebooks or manga through Kavita if those services
   suit your study plan.
3. **Work with subtitles.** Add subtitle files you are authorized to use. Subplz
   can create draft subtitles with Whisper; Bazarr can help manage subtitles for
   configured libraries. Treat machine-generated text as a draft and correct it
   against the source.
4. **Mine selectively.** Use Nagare with a configured media library and
   AnkiConnect. Capture short, useful sentences rather than importing large
   amounts of unreviewed material.
5. **Review cards in Anki.** Check sentence meaning, spelling, audio, and context
   before keeping a card. Prefer your own notes and appropriately licensed
   dictionaries, audio, and example material.
6. **Keep the routine sustainable.** Set a small daily review target, revisit
   interesting material, and adjust subtitle use as listening comprehension
   improves.

The Anki Desktop container uses host networking so Nagare can reach AnkiConnect
through `host.docker.internal`. The bundled Compose configuration also directs
Anki Beacon note-added events to Nagare's `/anki/events` endpoint. Protect the
AnkiConnect port with host firewall rules; do not expose it to the public internet.
To sync each Yomitan card immediately, enable Yomitan's **Force Anki sync on
adding card** option; it is off by default. See the
[Anki integration guide](docs/ANKI-INTEGRATION.md) for the complete setup and
the distinction between note notifications and collection sync.

The Compose file uses the custom image `ghcr.io/someonesgon/anki-desktop-docker`.
That image and the bundled sync-server image are selected for this integration;
see the [integration guide](docs/ANKI-INTEGRATION.md) and
[image catalog](docs/CONTAINER-IMAGES.md). Confirm the desktop image is publicly
pullable in your environment before deployment. Anki's self-hosted sync protocol
can change between releases, so keep the desktop and sync-server versions
compatible.

## Network and security notes

- The Compose service definitions are retained. The media Compose file's
  host-specific path and Homepage IP fallbacks were replaced with neutral defaults,
  with comments beside those settings. Configure machine-specific paths, ports,
  credentials, and Homepage addresses in `.env` as described above.
- These services are intended for a trusted private network. Do not expose
  administrative dashboards, AnkiConnect, indexer tools, or unauthenticated
  services directly to the internet. Use a properly secured VPN or reverse proxy
  and firewall rules if remote access is needed.
- Do not commit `.env`, service databases, API keys, personal configuration, Anki
  collections, or media. The `.gitignore` excludes local state and downloaded
  content; verify `git status` before every commit.
- Use only content you have permission to access, download, store, process, and
  share. Respect copyright, service terms, privacy, and applicable law. This
  repository does not provide media or authorize any particular source or use.
- Third-party images, containers, and software remain subject to their own
  licenses and terms. No project-wide license is implied by this setup.

## Persistent data, backups, and updates

Application settings and databases are stored beneath `config/`; Audiobookshelf
metadata is under `metadata/`. Media and downloads remain in the host directories
specified in `.env`. These paths are intentionally excluded from Git.

Back up service state and media separately. For a consistent database backup,
stop the relevant service or use its supported backup/export function first.
Never delete SQLite `-wal` or `-shm` files while a service is running.

Update images and recreate the stacks with:

```sh
docker compose --env-file .env -f anki-stack/docker-compose.yml pull
docker compose --env-file .env -f anki-stack/docker-compose.yml up -d
docker compose --env-file .env -f media-stack/docker-compose.yml pull
docker compose --env-file .env -f media-stack/docker-compose.yml up -d
```

Stop the stacks without deleting persistent data:

```sh
docker compose --env-file .env -f media-stack/docker-compose.yml down
docker compose --env-file .env -f anki-stack/docker-compose.yml down
```

Do not use `docker compose down -v` unless you intend to remove the named volumes
and understand the effect on your data.

## Troubleshooting

**Compose reports a missing bind-mount source:** confirm the host directories in
`DOWNLOADS_ROOT` and `MEDIA_ROOT` exist, are absolute paths, and are writable by
the configured UID/GID.

**A service cannot resolve another service:** confirm both stacks are connected to
the same external Docker network and that it exists.

**Homepage cards have broken URLs or no access switcher:** verify the corresponding
port and IP values in `.env`, then recreate the Homepage container.

**An Anki or Nagare integration fails:** confirm Anki Desktop and AnkiConnect are
running, the configured port is reachable from the host, and Anki's integration
settings are enabled.

**GPU acceleration is unavailable:** verify NVIDIA drivers and the NVIDIA
Container Toolkit on the host. The Compose file requests GPUs for Jellyfin and
Subplz. For a non-NVIDIA host, remove the `gpus` setting from the `jellyfin`
service and the `deploy.resources.reservations.devices` GPU block from `subplz`
in `media-stack/docker-compose.yml`; retain these edits locally and test the
resolved configuration before starting the services. These reservations are
intentionally left unchanged in this clean branch.
