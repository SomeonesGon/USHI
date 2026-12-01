# Docker Networking and Service Connections

The Compose files use two kinds of network attachment. Understanding the
difference is important when connecting AnkiConnect, Nagare, or another
container.

## Shared bridge network

Both Compose stacks attach bridge-network services to the external network named
by `DOCKER_NETWORK_NAME` (default `anki-network`). Create it once before starting
either stack:

```sh
docker network inspect anki-network >/dev/null 2>&1 || docker network create anki-network
```

Services attached to this shared bridge can resolve each other by Compose
container name. Use the container's internal port, not the host-published port:

| From | To | Address |
|---|---|---|
| Prowlarr | FlareSolverr | `http://flaresolverr:8191` |
| Shelfarr | Prowlarr | `http://prowlarr:9696` |
| Shelfarr | qBittorrent | `http://qbittorrent:8081` |
| Shelfarr | Audiobookshelf | `http://audiobookshelf:80` |
| TubeSync | Jellyfin | `http://jellyfin:8096` |
| Anki Desktop on the host | Anki Sync Server | `http://127.0.0.1:8080` |
| A bridge-network container | Anki Sync Server | `http://anki-sync:8080` |

These service-name addresses work only when both services are attached to the
same external Docker network. A host-published port such as `8080:8080` is for
host or external clients; it does not replace internal service discovery.

## Anki Desktop is different: host networking

The Anki Desktop container has `network_mode: host`. It shares the Docker host's
network namespace instead of joining `anki-network`; therefore:

- It has no `anki-desktop` DNS name on the bridge.
- Bridge-network containers must not use `http://anki-desktop:8765`.
- AnkiConnect listens on the host at the configured
  `ANKI_CONNECT_PORT` (default `8765`). The custom image sets its listener to
  `0.0.0.0` and its browser-origin list to `*`.
- The Anki Desktop client reaches the published sync-server port on the same host
  at `127.0.0.1:${ANKI_SYNC_HTTP_PORT}` (default `8080`).

Use the address that matches the client:

| Client | AnkiConnect address |
|---|---|
| Browser on the Docker host | `http://127.0.0.1:8765` |
| Browser on another LAN computer | `http://<server-lan-ip>:8765` |
| Browser on another Tailscale device | `http://<server-tailscale-ip>:8765` |
| Nagare container (configured in this stack) | `http://host.docker.internal:8765` |
| Another Linux bridge-network container | `http://host.docker.internal:8765` after adding the host-gateway mapping below |

### Connect Nagare to AnkiConnect

Nagare is a bridge-network container. Its Compose service already includes:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

In Nagare's Config page, set its AnkiConnect API URL to:

```text
http://host.docker.internal:8765
```

Keep Anki Desktop running with the target profile open. Nagare's AnkiConnect
integration calls the HTTP API on that host address; Anki Beacon separately
sends note-added events to Nagare at
`http://127.0.0.1:${NAGARE_PORT}/anki/events`. Those are two distinct
connections in opposite directions.

### Connect another bridge-network container

For another Linux container that needs AnkiConnect, add this mapping to that
service in its Compose file:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

Then configure its AnkiConnect URL as `http://host.docker.internal:8765`. If the
service is defined in one of these stack files, ensure it also joins the shared
`media` network. On Docker Desktop for macOS or Windows,
`host.docker.internal` is generally supplied by Docker; `host-gateway` is the
Linux Compose mapping used here.

An alternative is the host's LAN or Tailscale IP, provided the service can route
to it and host firewall rules allow it. Do not use the Anki Desktop service name
unless you intentionally redesign its networking.

## Browser extension access and security

Yomitan runs in the user's browser, not in the Docker bridge. Configure its
AnkiConnect URL with a host address reachable from that browser. The referenced
Anki Desktop image configures AnkiConnect to listen on all host interfaces and
allows browser origins; host firewall rules are therefore the main network
boundary. Restrict ports `8765`, `3000`, `5050`, and other administrative
interfaces to trusted LAN/Tailscale clients. Do not forward them directly to the
public internet.

AnkiConnect uses HTTP and is not an authenticated public API in this image's
default configuration. Treat it as a trusted-network integration. The browser
origin allow-list is configured broadly by the image to enable browser-based
Yomitan; it is not a substitute for firewall restrictions.

## Verify network reachability

From the Docker host, test the AnkiConnect API while Anki is running:

```sh
curl -sS -X POST http://127.0.0.1:8765 \
  -H 'Content-Type: application/json' \
  -d '{"action":"version","version":6}'
```

From a bridge-network container with the host mapping, use the same request
against `http://host.docker.internal:8765`. A version response confirms the
connection to AnkiConnect; it does not confirm Nagare's note-field mappings or
sync-server credentials.

For service DNS issues, check that both containers are on the shared network:

```sh
docker network inspect anki-network
```

When changing Anki Desktop settings in `.env`, recreate that service:

```sh
docker compose --env-file .env -f anki-stack/docker-compose.yml up -d --force-recreate anki-desktop
```
