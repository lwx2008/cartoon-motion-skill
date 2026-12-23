# 动画片剪辑 · Cartoon Motion

把一段中文口播做成双人漫画讲解短片。蓝发教练和金橙发学员负责对话，画面里的物件负责把道理讲明白。

**[下载最新版源码 ZIP](https://github.com/lwx2008/cartoon-motion-skill/archive/refs/heads/main.zip)**　·　[旧版 v0.2.0 发行包](https://github.com/lwx2008/cartoon-motion-skill/releases/download/v0.2.0/cartoon-motion-0.2.0.zip)　·　[豆包工作模式教程](docs/doubao.md)　·　[Codex 教程](docs/codex.md)　·　[原有 26 个动效案例](references/cartoon-motion/README.md)　·　[新增 30 个动效分镜](references/cartoon-motion/fitness-j.md)

![月卡案例。12 次共花 180 元，新增第 13 次后按次合计变成 195 元，月卡才省下 15 元](references/images/month-card.jpg)

*同一页账本，左边多出一次消费，右边月卡价保持不变。上图是随包分镜的实际渲染抽帧。*

## v0.3.0：训练手记

新增 J01–J30 原创图解分镜及一键生成任务目录工具，保留原有 26 例和六种讲解手势。新例子按实际口播重新对时，仍需视觉和声音验片。

## 第一次用

1. 解压 ZIP，打开包含技能的文件夹（源码包通常叫 `cartoon-motion-skill-main`）。能直接看到 `SKILL.md`、`package.json` 和 `scripts` 就对了。
2. 准备 Node.js 22 或更高版本、npm、Chrome / Chromium 和支持简体中文的字体。Windows 有可用的系统普通话语音时，可以直接试跑。也支持自己准备逐句 WAV。
3. 用能访问本地文件和终端的 Agent 打开这个文件夹，把下面这段发给它。首次安装依赖需要联网。

> 读取当前目录的 SKILL.md，按说明安装锁定依赖，检查环境，先把 examples/month-card 的 script.txt 和 story.json 复制到新建的 jobs/first 中运行。保留示例原件。导出 MP4、字幕和时间轴，生成并查看 review.jpg，告诉我最后一格怎么算出省 15 元。遇到失败请说明具体步骤，不要改系统安全设置。

拿到 `jobs/first/sample.mp4` 后，可以直接给自己的稿子。

> 用同一个 Skill，把下面的口播剪成一条新片。自行设计道具和动作，用新的任务目录。预检后渲染、回看并交付 MP4，不改原稿里的数字。我的文案是……

## 让手势跟上那句话

![六种讲解手势。蓝发教练和金橙发学员分别演示指向、托起、稳住、示停、换边和肯定](references/images/gestures.jpg)

在 `story.json` 里指定说话的角色，手势写 `"gesture": "auto"` 或留空。说“先看这里”会指向道具，说“慢慢抬起来”会向上托，普通陈述会自然收手。具体动作由中文关键词匹配，可以[按镜头指定手势和落点](references/format.md#讲解手势)。已有分镜写了 `none` 就保持不动。

## 想自己跑命令

下面的演示直接在示例目录生成文件。第一次请使用解压后的干净目录。Windows PowerShell 若限制 npm 脚本，用 `npm.cmd` 执行 npm 命令。

```sh
npm ci --no-audit --no-fund
node scripts/doctor.cjs examples/month-card
npm test
node scripts/render.cjs examples/month-card --check
node scripts/render.cjs examples/month-card
node scripts/render.cjs examples/month-card --review
```

查看 [月卡原稿](examples/month-card/script.txt) 和 [对应分镜](examples/month-card/story.json)。新稿由 Agent 读文案并写分镜，命令行负责校验和渲染。仅修改原稿会保留旧道具，需要同步重做分镜。缺本地执行能力时，可让 Agent 交付两份输入文件，带到有渲染环境的电脑上完成。

| 任务目录中的文件 | 用途 |
| --- | --- |
| `script.txt`、`story.json` | UTF-8 口播和逐句分镜，一条非空行对应一镜 |
| `voice/001.wav` 等 | 可选，按非空行顺序编号。没有 Windows 普通话语音时需提供 |
| `sample.mp4` | 1620 × 1080，3:2 横版，30 fps，H.264 / AAC，带烧录字幕和章节 |
| `captions.srt`、`timeline.json` | 字幕、镜头范围、章节和声音落点 |
| `review.jpg` | 每格宽 390 像素的验片图，最多 12 格，含末帧 |

## 画面与能力范围

- 同一组 Q 版角色演完整段对话。双人镜固定比例，物件在中央自适应。角色按语音强弱开合口型，两人默认共用讲解音色。
- 让道具表演因果。用[分镜格式](references/format.md)设计新道具，按[画面正反例](references/cartoon-template.md)检查细字、手势、机位和结果停留。
- 声音包括口播和短促的触碰、落定、划写、揭晓提示。没有配乐。技能本身无需模型 API 密钥，也不依赖私人知识库或创作工作台。所选 Agent 的联网和数据处理方式由其自身决定。
- 适合知识讲解、数字对比、训练记录与情绪故事。精确人体动作演示、真人素材剪辑和自动发布超出此版范围。右侧题签为「训练手记」。
- 在同一台 Windows 电脑上做过豆包工作模式和 Codex 的独立试用。v0.2.0 另用双人讲解短片检查六种手势，详见[实测与常见问题](docs/troubleshooting.md)。不同 Agent 会设计不同的镜头。

## 许可

仓库原创代码、文档、角色绘制和示例按 [MIT](LICENSE) 提供。Remotion、FFmpeg、浏览器、字体和配音等各自遵循适用条款。详见[第三方说明](THIRD_PARTY.md)。
