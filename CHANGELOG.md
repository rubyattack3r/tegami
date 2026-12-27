# Changelog

All notable changes to this project are documented in this file. The format
is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Fixed

- **Clear** discards pending drops. Studio and delivery pages keep the
  password field read-only while opening a file.
- The Studio reports blocked clipboard copies and selects an incorrect
  password for replacement. ZIP dates stay within 1980–2107 in every time zone.
- File-only CLI commands work without a system temporary directory. The CLI
  and HTML page now use “1 byte” for a one-byte file.
- The formatting check reports formatter failures. Stopping the manual
  browser checks cleans up their fixtures.
- The Studio keeps files with matching names, sizes and modification times
  and numbers duplicate names in the ZIP.
- The Studio locks the file selection and password during encryption. The
  result card uses the size and password from that delivery.
- Newly created CLI HTML pages accept passwords with fewer than 12 characters
  when they meet the 12-byte minimum. The Studio and CLI still accept the
  same 12 to 4096 UTF-8 bytes.

## [0.2.0] - 2026-11-02

### Added

- **A guide to hosting a delivery on a website**, for networks that check or
  rewrite web pages: how to serve deliveries as downloads, and what to tell
  recipients. See [Hosting a delivery](docs/hosting.md).

### Changed

- **HTML deliveries hold up to 500 MiB**, up from 50 MiB, and still open in
  any modern browser, though Safari can take a long time to load large ones.
  Pages are opened in 4 MiB pieces with a progress percentage, so large files
  no longer freeze the page while they open.
  HTML files made now don't open in the 0.1.0 Studio or CLI.
- **Japanese pages read more naturally**, rewritten from Japanese rather than
  following the English sentence by sentence.
- The Studio notes that Safari can be slow to load large HTML files.

### Removed

- `tegami open` and the Studio's Open tab no longer open HTML files made with
  0.1.0, and say so when given one. Those files still open on their own in a
  browser, or with the 0.1.0 Studio or CLI.

### Security

- Built with Go 1.26.10, which fixes GO-2026-6809 in `crypto/x509`. Tegami
  itself makes no network connections, so it was not exposed.

## [0.1.0] - 2026-10-18

### Added

- **Tegami Studio** (`tegami.html`), a single offline page that encrypts and
  opens files in the browser. Drop in files or a folder (sent as one ZIP),
  get a strong generated password, and follow the next steps on the result
  card. Light, dark, and system themes.
- **HTML deliveries** up to 50 MiB that open in any modern browser, and
  **Tegami files** (`.tegami`) up to 3 GiB, opened with the Studio in
  Chromium-based browsers.
- **Codenames** such as `quiet-harbor` name each delivery, so the real
  filename stays hidden until it is unlocked, and stays out of tab titles and
  browser history afterwards.
- The Studio's **Open** tab also opens HTML deliveries without running the
  sender's page, for deliveries from people you don't trust.
- **English and Japanese** pages, matched to the browser's language and
  changed from a language menu.
- **Accessible pages**: every password field has a visible label that stays
  in place while you type, and every delivery has a main landmark with its
  codename as the page heading.
- **Linux fonts**: pages use the desktop's own font on GNOME, Ubuntu, and
  other Linux desktops, including GNOME Web, and the Japanese form of Noto
  Sans CJK for Japanese text.
- **The `tegami` command**: `pack` (HTML by default, or `--format blob`),
  `open`, `inspect` (codename, format, and size without the password),
  `password`, `studio`, and `version`. It supports pipes (`--input -`,
  `--output -`, `--name`), `--password-file`, `--json` output, and stable exit
  statuses for scripts.
- **Security**: Argon2id password hashing (64 MiB, three passes, one lane), a
  commitment to each delivery's key, and filenames padded so their length
  stays hidden. See the [security model](docs/security.md).
- **Verifiable releases**: binaries for Linux, macOS, and Windows on `amd64`
  and `arm64`, with `tegami.html`, checksums, and build provenance. Every
  build of `tegami.html` is identical, so it can be checked by rebuilding it.
