# Veo for Activepieces

<img src="https://cdn.acedata.cloud/8nxyy9.jpg" alt="Veo" width="72">

Create Veo videos from text, first/last frames, or reference images through Ace Data Cloud, and query the **same task ID**. This independent Piece is distributed on npm; it is not automatically included in the Activepieces shared catalog. [中文指南](README.zh-CN.md)

## Install

In an Activepieces CE 0.92.2+ instance with custom Pieces enabled, open **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry**. Enter `@acedatacloud/piece-veo` and the published version (this source targets `0.1.3`), then search **Veo** in a flow. Current upstream policy pauses unsolicited monorepo PRs and permits independent npm Pieces.

Sign in to [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen). On the **General Application** card, select **Create API Key** first if no key appears, then copy **API KEY** into the Piece connection. For a separate key use **Manage Keys → Create**. If restricting **Allowed APIs**, include `/veo/videos` and `/veo/tasks`. If the General Application balance is low, use **Top Up** on that card. Never put the key in a prompt or flow export.

## Create and retrieve a video

- **Create a video task** generates from a text prompt. The former prompt-only workflow still uses `veo31-fast`; you may choose `veo3`, `veo3-fast`, `veo31-fast`, or `veo31`. Optional 4K requires `veo31` and text-to-video.
- **Create Veo video from frames** uses one first-frame URL or two URLs for the first and last frame, with an optional prompt, model and aspect ratio.
- **Create Veo video from reference images** combines 1–3 image URLs with `veo31-fast-ingredients`. The API uses that model for this operation. Prompt and output format are optional.
- **Get Veo task** looks up one existing task ID. A pending preview is not a finished video; `media_urls` contains final output only after success.

For image actions, enter accessible HTTP(S) URLs one per line or as a JSON array, without embedded credentials. Use only material you are authorized to use. Optional resolution and model choices can change the [current price](https://platform.acedata.cloud/models?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen). Image input actions do not offer 4K because the public API currently limits 4K to text-to-video with `veo31`.

Import a credential-free example: [text](https://raw.githubusercontent.com/AceDataCloud/VeoActivepieces/main/examples/veo-quickstart.json), [frames](https://raw.githubusercontent.com/AceDataCloud/VeoActivepieces/main/examples/veo-frames-quickstart.json), or [reference images](https://raw.githubusercontent.com/AceDataCloud/VeoActivepieces/main/examples/veo-ingredients-quickstart.json). Each has an empty connection and maps the creation output's `task_id` to the lookup. Replace image placeholders with real accessible URLs before running. The instance also needs the official manual trigger `@activepieces/piece-manual-trigger@0.0.8`.

Run a creation action **once** and save `task_id`; while pending, wait and rerun only **Get Veo task**. Submission retries and the examples' automatic retries are disabled. After a timeout, 5xx, or missing task ID, inspect [request history](https://platform.acedata.cloud/console/usages?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen) before resubmitting. A missing or mismatched task or a finished response without a video is reported as an error. Reference URLs may be stored in flow/run inputs; protect them accordingly.

Separate Veo endpoints for extension, object edits, reshooting, upsampling, and batch task lookup are not yet exposed by this Piece. API access and model availability are account-dependent; check current entitlements and pricing before submitting.

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm test
npm pack --dry-run
```
