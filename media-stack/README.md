# Media Stack

The media stack supplies locally managed audio and video to the language-learning
workflow. See the root [setup guide](../README.md) for installation, configuration,
safe networking, and the recommended immersion workflow.

Run Compose commands from the repository root and pass the root `.env` file:

```sh
docker compose --env-file .env -f media-stack/docker-compose.yml config
docker compose --env-file .env -f media-stack/docker-compose.yml up -d
```

Service definitions are retained from the existing setup. Host storage and
Homepage address fallbacks use generic values; comments in the Compose file and
this repository's `.env.example` show where to override them for your host.
Prefer setting these values in `.env`.

## TubeSync and Jellyfin

TubeSync saves media under the configured `MEDIA_ROOT/Videos` directory, which
Jellyfin exposes inside its container as `/videos`. Configure TubeSync only for
content you are authorized to download and use. In TubeSync, add Jellyfin at
`http://jellyfin:8096` with a Jellyfin API key if you want completion notifications
to trigger library refreshes.

## Local media and Anki

Use Jellyfin to play language media and Subplz to generate draft subtitles where
appropriate. Nagare can use subtitle lines to prepare sentence-mining cards via
AnkiConnect. Review generated text and audio manually before adding it to a study
deck.

TubeSync is unauthenticated when its optional `TUBESYNC_HTTP_USER` and
`TUBESYNC_HTTP_PASS` values are empty. Keep the port on a trusted network or set
credentials and restrict access with your firewall.
