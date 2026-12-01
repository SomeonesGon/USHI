# Anki, Yomitan, and Nagare Integration

The Anki images are configured to work together with the bundled Nagare service.
The flow is local to your home server:

1. **Yomitan** in your browser sends a new note to Anki Desktop through
   **AnkiConnect**.
2. **Anki Beacon** emits a `note_added` webhook to Nagare.
3. **Nagare** uses the Beacon event and AnkiConnect to match the note with the
   active subtitle/media context and enrich the Anki note.
4. If you enable Yomitan's **Force Anki sync on adding card** option, Yomitan
   asks AnkiConnect to sync the collection immediately to the configured
   self-hosted **Anki Sync Server**.

The workflow does not require AnkiWeb sync or a hosted sync service. The self-hosted
server URL is passed to the Anki Desktop image as
`http://127.0.0.1:8080` by default, using `ANKI_SYNC_HTTP_PORT` if changed.

## What the bundled Anki Desktop image provides

The custom [Anki Desktop image](CONTAINER-IMAGES.md#anki-and-sync) documents these
components as preinstalled and enabled by the Compose environment:

- **AnkiConnect** on port `8765`, which lets Yomitan and Nagare read/write the
  running Anki profile.
- **Anki Beacon**, which publishes note-added events so Nagare can react without
  waiting for repeated polling.
- **Local Audio Server for Yomichan/Yomitan** on port `5050`, which can serve
  locally installed pronunciation collections.
- A configurable Anki sync server URL pointing at the bundled sync server.

These are features of the referenced third-party image, not separate services in
this Compose project. Keep the image tag and its documentation in mind when
upgrading.

## Configure and connect the services

### 1. Set up self-hosted sync

Before starting the Anki stack, replace the example values for
`ANKI_SYNC_USER1`, `ANKI_SYNC_USER2`, and `ANKI_DASHBOARD_AUTH` in `.env` with
unique credentials. The sync users use `username:password` format.

Start the Anki stack and open Anki Desktop at `http://<server-address>:3000`.
Create or select the Anki profile you will use. In Anki's syncing preferences,
configure the server at `http://127.0.0.1:8080` and sign in with one of the
`ANKI_SYNC_USER*` accounts. The sync server dashboard is on port `8082`.

The app's sync protocol can change. The bundled sync server image is tagged
`26.05`; do not assume it is compatible with every later Anki Desktop build.
Check the upstream image notes and Anki's
[self-hosted sync documentation](https://docs.ankiweb.net/sync-server.html)
before upgrading either side.

### 2. Connect Yomitan in your browser

Install [Yomitan](https://github.com/yomidevs/yomitan) in the browser you use to
access the server. Keep Anki Desktop running and configure Yomitan's Anki
integration to use AnkiConnect at:

```text
http://<server-address>:8765
```

Use `127.0.0.1` if the browser runs on the Docker host. If it runs on another LAN
device, use the Docker host's LAN address and allow that browser origin in
AnkiConnect's configuration. Keep port `8765` restricted to trusted devices.
Follow the [Yomitan Anki integration guide](https://yomitan.wiki/anki) to select
the target deck, note type, field templates, and dictionary data. In Yomitan's
advanced Anki settings, enable **Force Anki sync on adding card** if you want
each new Yomitan card to trigger a sync. This option is off by default. It calls
AnkiConnect's sync action after the note is created; it is distinct from Anki
Beacon's notification to Nagare. See the
[setting in Yomitan](https://github.com/yomidevs/yomitan/blob/master/ext/settings.html#L2168-L2176)
and its [sync implementation](https://github.com/yomidevs/yomitan/blob/master/ext/js/display/display-anki.js#L952-L957).

### 3. Connect Nagare to AnkiConnect

Open Nagare on its configured port (default `9470`) and use its Config page to
set the AnkiConnect URL to:

```text
http://host.docker.internal:8765
```

Nagare uses bridge networking and the Compose service includes the
`host.docker.internal:host-gateway` mapping. Anki Desktop uses host networking,
so it is not addressable from Nagare by the Docker service name
`anki-desktop`. The host-gateway address is the route from the bridge container
to the AnkiConnect listener on the host. See
[Docker networking](NETWORKING.md) for other containers and platform details.

Configure the note type and field mappings in Nagare to match the note type
selected in Yomitan. The field names depend on your own Anki model.

### 4. Deliver note-added events to Nagare

The Compose configuration sets `ANKIBEACON_URL` for the desktop image to
`http://127.0.0.1:9470/anki/events`. Because Anki Desktop uses host networking,
that address reaches the Nagare port published on the host. If you change
`NAGARE_PORT`, update `ANKIBEACON_URL` in `.env` to the same host port:

```text
http://127.0.0.1:<NAGARE_PORT>/anki/events
```

Recreate Anki Desktop after changing its environment:

```sh
docker compose --env-file .env -f anki-stack/docker-compose.yml up -d --force-recreate anki-desktop
```

Anki Beacon configuration can also be inspected in Anki under
**Tools → Add-ons → Anki Beacon → Config**. Its `note_added` operation must be
enabled and include Nagare's `/anki/events` URL. The current Compose default
targets Nagare's default published port.

### 5. Optional local audio

The Local Audio add-on is installed, but its pronunciation collections are not
included in this repository. Add collections only when you have the right to use
them, then configure the add-on's database as described by its
[upstream project](https://github.com/yomidevs/local-audio-yomichan). In Yomitan's
**Audio → Configure audio playback sources**, add a Custom URL (JSON) source:

```text
http://localhost:5050/?term={term}&reading={reading}
```

If Yomitan runs on another device, replace `localhost` with the server address
and restrict access to the trusted LAN. Check the upstream collection terms
before downloading or redistributing any audio data.

## Note-add sync behavior

Yomitan first adds the note to the open local Anki collection through
AnkiConnect. If **Force Anki sync on adding card** is enabled, Yomitan then calls
AnkiConnect's separate sync action. Because the Anki Desktop image is configured
to use the bundled server URL, this sync targets the self-hosted server rather
than requiring AnkiWeb.

Anki Beacon separately sends the `note_added` event to Nagare; Beacon itself does
not perform or confirm synchronization. If Yomitan's force-sync option is off,
use Anki's Sync button or its configured automatic open/close sync behavior. See
[Anki's syncing guide](https://docs.ankiweb.net/syncing.html) and
[Yomitan's Force Anki sync setting](https://github.com/yomidevs/yomitan/blob/master/ext/settings.html#L2168-L2176).

## Troubleshooting

- **Yomitan cannot connect:** confirm Anki is open, AnkiConnect is enabled, port
  `8765` is reachable from the browser, and host firewall rules permit access
  from that device.
- **Nagare does not see new notes:** confirm its AnkiConnect URL, the Beacon
  `note_added` URL, and the Nagare `/anki/events` route and port. Check both
  container logs.
- **Another container cannot reach AnkiConnect:** it must use the host gateway
  address as described in [Docker networking](NETWORKING.md); `anki-desktop` is
  not a Docker DNS name in host-network mode.
- **Note created but absent from another Anki client:** sync Anki Desktop with
  the self-hosted server; note creation and remote synchronization are separate.
- **Audio lookup fails:** confirm the Local Audio add-on is enabled, its data
  collections are installed, and port `5050` is reachable from the browser.
