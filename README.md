# Veo for Activepieces

<img src="https://cdn.acedata.cloud/8nxyy9.jpg" alt="Veo" width="72">

Use your own Ace Data Cloud account to create a video from a text prompt with veo31-fast and look up its task ID.

## Install

In a self-hosted Activepieces instance with custom pieces enabled, open **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry**. Enter `@acedatacloud/piece-veo` and the published version (this release targets `0.1.2`). Add **Veo** to your flow.

Sign in to [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen). On the **General Application** card, if no key appears, select **Create API Key** first. Then click the copy button beside **API KEY** and paste the key into the piece connection. If the General Application balance is low, click **Top Up** on that card. Keep the key out of prompts and flow inputs.

## Use

The included `examples/veo-quickstart.json` imports a manual trigger, a creation action and **Get Veo task**. Both connections are blank. Select your connection before running the flow. Creating a task spends credits at the [current price](https://platform.acedata.cloud/models?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen). It returns `task_id` immediately. Task lookup retrieves the same ID. If the task is pending, repeat only the lookup step later. Use `media_urls` when the result is successful.

The importable package is published independently by Ace Data Cloud.
