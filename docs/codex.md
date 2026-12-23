# 用 Codex 剪动画片

[返回首页](../README.md) · [排查运行问题](troubleshooting.md)

## 只试一次

解压 [最新版源码 ZIP](https://github.com/lwx2008/cartoon-motion-skill/archive/refs/heads/main.zip)，在 Codex 打开直接包含 `SKILL.md` 的目录。发下面这段即可。这个方法不依赖全局安装。要使用 J01–J30，请确认 `package.json` 的版本为 0.3.0 或更新，并且有 `scripts/fitness-example.cjs`。

> 读取当前目录的 SKILL.md。先在 jobs/demo-01 新建一个任务，复制 examples/month-card 中的 script.txt 和 story.json。检查 Node、安装项目锁定依赖、运行 doctor 和 npm test。使用 scripts/render.cjs 完成 --check、渲染和 --review，回看实际画面并给我 MP4 和验片图。如果目标目录已用过，请换新目录。只处理本项目。

预期会生成 `jobs/demo-01/sample.mp4`。手动运行请看[命令清单](../README.md)。

## 经常用

1. 将完整的 `cartoon-motion` 文件夹放在工作项目的 `.agents/skills/` 下，形成 `.agents/skills/cartoon-motion/SKILL.md`。若想在自己的多个项目中使用，也可放到 `$HOME/.agents/skills/cartoon-motion/`。选择一处，避免重名。目录规则见 [Codex 官方技能说明](https://developers.openai.com/codex/skills/)。
2. 在技能目录执行一次 `npm ci --no-audit --no-fund` 和 `npm test`。首次运行也可以交给 Codex 做。确认示例、脚本、角色文件和参考图都在原位置。
3. 打开要存放作品的工作项目，在新会话中输入 `$cartoon-motion`。如果没找到技能，检查文件夹层级，或直接提供 `SKILL.md` 的完整路径。后续每条新片都单独存放。

> 用 $cartoon-motion 将下面的口播剪成动画片。把本次输入和输出放在当前项目的 jobs/episode-01。你负责分镜，请按文案设计物件变化，保留数字和单位，执行预检、出片、缩图检查和回放。告诉我 MP4、字幕和时间轴在哪里。原稿如下
> [粘贴文案]

## 用自己的声音

将每句普通话保存为 `jobs/episode-01/voice/001.wav`、`002.wav` 等。先确定原文怎么分行，再让 Codex 严格保留每行并按行写分镜。运行命令时在技能根目录传入任务的绝对路径。若同一稿要对比两个 Agent，只共用原稿和音频，分别使用新目录，让它们各自设计分镜。
