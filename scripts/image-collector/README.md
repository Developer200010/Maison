# Fashion Image Collector

Discovers and downloads categorized men / women / kids fashion images through **documented APIs only**
(Pixabay, Openverse, Wikimedia Commons), keeping license and attribution data for every file.
It does not bypass paywalls, logins or anti-bot systems, and it never upscales or relabels images.

> Status: written but **not executed** by the author tooling. Run the manual checks at the bottom first.

## Architecture

```
main.py                      CLI entry point
config.json                  every tunable (limits, resolution, providers, licenses, queries)
collector/
  config.py                  load + validate config
  categories.py              hierarchy -> folders, search terms, query generation, folder creation
  discovery.py               categories x image types x queries x providers x pages; filters; batching
  providers/                 base.py (interface), pixabay.py, openverse.py, commons.py, registry.py
  downloader/                downloader.py (retry/backoff, streaming), validator.py (Pillow), dedupe.py (phash)
  metadata/store.py          images.csv/json, licenses.csv, failed-downloads.csv, resume indexes
  ratelimit.py  cache.py     per-provider rate limits, API request budget, 24 h response cache
  dashboard.py  stats.py     rich terminal dashboard, counters
```

Output (default `my-app/fashion-assets/`, set `output_dir` to change; **add it to .gitignore**):

```
fashion-assets/
  men|women/{clothing|footwear|accessories}/<subcategory>/{product-only|model-wearing}/<files>
  kids/{boys|girls|baby|footwear|accessories}/<subcategory>/{product-only|model-wearing}/<files>
  men|women|kids/{product-only,model-wearing}/ , kids/clothing/   (created per the spec; reserved, empty)
  metadata/  images.csv  images.json  licenses.csv  failed-downloads.csv  summary.json
  logs/collector.log     .cache/  (API response cache)
```

File names: `{provider}_{id}_{WxH}.{ext}`.

## Setup

```powershell
cd scripts\image-collector
python -m venv .venv ; .venv\Scripts\Activate.ps1
pip install -r requirements.txt            # Python 3.11+
$env:PIXABAY_API_KEY = "your-key"          # free key: https://pixabay.com/api/docs/
```

1. Edit `config.json` -> `user_agent_contact` (your email or site URL). **Required for Wikimedia Commons**,
   which asks API clients to identify themselves. It is only sent in the User-Agent header to the providers.
2. Optional, higher Openverse limits: register an application yourself (`POST /v1/auth_tokens/register/`),
   then set `OPENVERSE_CLIENT_ID` and `OPENVERSE_CLIENT_SECRET`. Anonymous access works without this.
3. Providers without credentials are skipped with a warning.

## Commands

```powershell
python main.py --list-categories
python main.py --dry-run --category men/clothing/jeans            # queries APIs, downloads nothing
python main.py --category men/clothing/jeans --limit 5            # 5 images (3 product-only, 2 model-wearing)
python main.py --category women --providers openverse,commons     # whole branch, chosen providers
python main.py                                                    # everything, per config limits
python main.py --report                                           # summary of the existing library
python main.py --max-api-requests 300 --concurrency 2 --no-dashboard
```

Interrupt with Ctrl+C at any time; progress is saved. Re-running resumes: known images (by source id and URL),
duplicates and permanently rejected files are never downloaded again. Network failures are retried next run.

## Key config options

| Option | Meaning |
|---|---|
| `images_per_category` | cap per group (e.g. `men/clothing`, `kids/boys`) |
| `images_per_subcategory` | cap per folder; split half `product-only`, half `model-wearing` (`split_by_image_type`) |
| `minimum_width/height`, `resolution_mode` | `long_side`: longest side >= the larger minimum (plus `minimum_short_side`); `both_sides`: literal width AND height |
| `hd_threshold`, `uhd_threshold` | tier labels: `hd` >= 1920, `4k` >= 3840 on the long side |
| `preferred_aspect_ratio`, `acceptable_aspect_ratios`, `strict_aspect` | ranking (and optional hard filter) |
| `formats`, `max_file_size_mb` | accepted formats (checked on the real file), size cap |
| `duplicate_detection`, `duplicate_threshold` | perceptual-hash on/off, Hamming distance |
| `max_api_requests`, `providers.*.max_api_requests`, `max_pages_per_query` | request budgets |
| `allowed_licenses` | families: `cc0`, `pdm`, `by`, `by-sa`, `pixabay` (anything else, including NC/ND/unknown, is rejected) |
| `query_templates`, `blocklist_terms`, `kids_blocklist_terms` | search wording and content exclusions |

## What the metadata means

- `image_type` comes from **search intent and tags**, not image analysis, so some mislabels are expected.
  Images are **never paired** as "the same product"; there is no pairing field.
- `native_resolution_status`: `native` = the provider's original file at its real size (this tool never upscales;
  it cannot prove the photographer didn't); `provider-resized` = a derivative size offered by the provider;
  `unverified` = reported size differs from the file received. `resolution_tier` is measured from the real file.
- `license`, `license_url`, `attribution_required`, `attribution_text`, `creator`, `page_url` are kept per image
  (also in `licenses.csv`). Attribution-required images (CC BY / BY-SA) must be credited on the site.
  BY-SA has share-alike terms; remove `by-sa` from `allowed_licenses` if that is a concern.

## Provider notes and limits (re-check current terms before large runs)

- **Pixabay**: key required; default 100 req/60 s; responses must be cached 24 h (done); images must be downloaded
  rather than hotlinked; systematic bulk downloading is discouraged. Original-size `imageURL` is only returned for keys
  with full API access; otherwise files top out near 1280 px and are skipped by the default HD filter. The Pixabay docs
  page could not be fetched while building this, so parameter and field names come from prior knowledge: verify them.
- **Openverse**: anonymous limits are low (exact numbers and max `page_size` were not confirmed). If the API rejects a
  filter, adjust or clear it via `providers.openverse.extra_params` / `license`.
- **Wikimedia Commons**: needs a contact in the User-Agent. License text is free-form, so only recognised allowed
  licenses pass. The `generator=search` + `imageinfo` call was not exercised against the live API: check the first dry run.
- Openly licensed 1920+ px studio product shots are scarce; expect low yield for many subcategories (see `--report`).
- Kids imagery: extra blocklist applied, but you must still review kids folders yourself.
- You are responsible for complying with each provider's current terms and each image's license.

## Adding a provider

Subclass `collector.providers.base.Provider`, implement `search(query, page) -> SearchResult` (return `Candidate`
objects with license fields), then register it in `providers/registry.py` or add to `config.json`:
`"mysource": {"enabled": true, "class": "mypackage.mymodule:MyProvider", "max_api_requests": 500}`.

## Manual test scenarios (expected results)

1. `python main.py --list-categories` -> lists ~140 paths such as `men/clothing/jeans`.
2. `python main.py --dry-run --category men/clothing/jeans` -> dashboard shows discovered > 0 and
   "Dry-run would download"; no image files appear; `logs/collector.log` shows `[dry-run]` lines.
3. `python main.py --category men/clothing/jeans --limit 5` -> up to 5 files under
   `men/clothing/jeans/product-only|model-wearing/`; matching rows in `images.csv`, `images.json`, `licenses.csv`.
4. Run the same command again -> no new downloads; "Already known" counter rises.
5. Set `minimum_width`/`minimum_height` to 5000 -> almost everything rejected; no file is labelled `4k`.
6. Cut the network mid-run -> retries with backoff; transient failures in `failed-downloads.csv` (`permanent=no`);
   next run retries them.
7. Remove `PIXABAY_API_KEY` -> warning "Skipping provider pixabay", run continues with the others.
8. Empty `user_agent_contact` -> commons skipped with a warning.
9. `python main.py --report` -> counts per category, tier, source and license family.
10. Spot-check `kids/` files and confirm every image has a license row.
