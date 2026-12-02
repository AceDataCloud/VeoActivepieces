# Veo · Activepieces

<img src="https://cdn.acedata.cloud/8nxyy9.jpg" alt="Veo" width="72">

通过 Ace Data Cloud 使用文字、首尾帧或参考图片创建 Veo 视频，并按**同一个任务 ID**查询。此独立 Piece 通过 npm 分发，尚不等于已进入 Activepieces 共享目录。[English](README.md)

## 安装

在支持自定义 Piece 的 Activepieces CE 0.92.2+ 中，进入 **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry**，输入 `@acedatacloud/piece-veo` 和已发布版本（本源码目标为 `0.1.4`），随后在流程中搜索 **Veo**。上游当前暂停外部主动主仓 PR，允许独立 npm Piece。

登录 [Ace Data Cloud 应用管理](https://platform.acedata.cloud/console/applications?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen)。若**通用应用**卡片尚无 Key，先选择**创建 API Key**，再复制卡片上的 **API KEY** 到 Piece 连接；独立 Key 可用 **Manage Keys → Create**。若限制 **Allowed APIs**，应包含 `/veo/videos` 和 `/veo/tasks`。余额不足时在卡片上充值。不要将密钥写入提示词或导出流程。

## 创建与查询

- **Create a video task** 用文字生成。旧版只填提示词的流程仍默认 `veo31-fast`；也可选择 `veo3`、`veo3-fast` 和 `veo31`。可选 4K 仅支持文生视频的 `veo31`。
- **Create Veo video from frames** 可输入一张首帧，或依次输入首帧和尾帧，并可选提示词、模型及比例。
- **Create Veo video from reference images** 以 1–3 张参考图生成，固定使用 `veo31-fast-ingredients`；提示词和输出格式可选。
- **Get Veo task** 查询一个既有任务；未完成的预览不是最终视频，成功后使用 `media_urls`。

图片动作支持逐行填写可访问的 HTTP(S) 地址或 JSON 数组，不可在地址中嵌入凭据，仅使用有权使用的素材。模型和分辨率会影响[当前价格](https://platform.acedata.cloud/models?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen)。按当前公开合同，4K 仅用于 `veo31` 文生视频，不在图片动作中提供。

可导入无密钥的[文字](https://raw.githubusercontent.com/AceDataCloud/VeoActivepieces/main/examples/veo-quickstart.json)、[首尾帧](https://raw.githubusercontent.com/AceDataCloud/VeoActivepieces/main/examples/veo-frames-quickstart.json)或[参考图](https://raw.githubusercontent.com/AceDataCloud/VeoActivepieces/main/examples/veo-ingredients-quickstart.json)示例。示例连接为空，创建动作的 `task_id` 已映射到查询；运行前替换图片占位符并选择连接。实例还需官方手动触发器 `@activepieces/piece-manual-trigger@0.0.8`。

创建动作只运行一次并保存 `task_id`；pending 时仅等待并重新查询。提交及示例均不自动重试。超时、5xx 或未返回任务 ID 时先查[请求历史](https://platform.acedata.cloud/console/usages?utm_source=activepieces&utm_medium=referral&utm_campaign=evergreen)，避免重复计费。任务不存在、ID 不匹配或结束却没有视频时会报错。参考图地址可能保留在流程和运行记录中，请注意保护。

视频延长、对象编辑、重拍、升采样和任务批查等独立 API 暂未在此 Piece 暴露。实际模型与服务权限以账号及当前价格为准。
