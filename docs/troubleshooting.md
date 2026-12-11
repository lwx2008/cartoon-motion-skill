# 运行检查与实测范围

[返回首页](../README.md) · [豆包](doubao.md) · [Codex](codex.md)

## 已经验证了哪些步骤

在同一台 Windows 电脑的独立任务目录，Codex 和豆包桌面端「工作 · 本地电脑」都曾用试用包给同一份七句月卡稿自行设计分镜、导出并复核。发布版取两份复核后的分镜，用新的本地依赖重新渲染。没有再次让两个模型写新分镜。

| 已有分镜 | 时长 | 帧数 | 内容 |
| --- | --- | --- | --- |
| Codex | 21.80 秒 | 654 | 账本、打卡、累计和差额。作为随包可运行例子 |
| 豆包 | 22.27 秒 | 668 | 票根和价格对比。首镜读数另做了[排版对照](../references/cartoon-template.md) |

本机使用 Node.js 22、Windows 系统中文语音、Chrome。检查了成片解码、逐镜抽帧、语音转写、音量和浏览器静音回放。两份分镜均使用相同的双人镜位。分镜创意、台词语气和最终可读性仍需要人工验片。其他操作系统、手机端和云端执行环境未实测。

## 常见问题

| 现象 | 怎么处理 |
| --- | --- |
| 找不到 package.json 或 SKILL.md | 切换到解压后同时包含这两个文件的目录 |
| PowerShell 拒绝运行 npm.ps1 | 使用 `npm.cmd ci --no-audit --no-fund` 和 `npm.cmd test` |
| 缺少依赖或 FFmpeg | 检查首次联网安装是否成功。已有 FFmpeg 时可把 `FFMPEG_PATH` 指向可执行文件 |
| 找不到浏览器 | 安装 Chrome / Chromium，或将 `CHROME_PATH` 设成可执行文件的绝对路径。Windows 也会尝试本机 Edge |
| 找不到普通话语音 | 运行 `node scripts/doctor.cjs jobs/episode-01`，按提示换系统声音或放入逐句 WAV |
| 配音文件缺失 | 只要任务里有 `voice` 目录就按文件模式处理。非空稿件行从 001 连续编号，使用真实有效的 WAV 文件 |
| 中文显示为方框 | 确认系统已安装可用的中文字体，例如微软雅黑、苹方或 Noto Sans CJK SC |
| 金额太小或贴边 | 对照[缩图修正示例](../references/cartoon-template.md)，缩短多余大位移、扩大文字框，再肉眼读一次金额 |
| 音效没有对上 | 将 `at` 对到实际发生变化的可见关键帧。不要在完全相同的两个姿势之间加声音 |
| 提示已有输出 | 在新目录只复制输入文件和可选的 voice 目录。渲染与验片都不会覆盖已有文件 |
| 电脑吃紧 | 将 `JOBS` 设为 1。程序默认用 2，最多用 6 |
| 只能拿到文字 | 本地渲染需要文件和终端权限。拿到两份输入文件后可按首页命令自行渲染 |

Windows PowerShell 可在当前窗口设置语音，名字以本机 doctor 输出为准。下例仅在列出了此声音时适用。

```powershell
$env:SPEECH_VOICE = 'Microsoft Kangkang'
$env:SPEECH_RATE = '1.04'
node scripts/render.cjs jobs/episode-01
```

系统语音速率范围为 0.7–1.5。自行提供 WAV 时速率由录音决定。换配音会改变时长与事件帧号。运行 doctor 的文件检查不代替对真实音轨和中文字体的回看。
