# 用豆包工作模式做第一条片

[返回首页](../README.md) · [排查运行问题](troubleshooting.md)

这里走的是豆包桌面端的「工作 · 本地电脑」。需要它能在选定文件夹读写文件、执行终端命令并查看图片。只在聊天里发一个 ZIP，不一定具备这些能力。

## 先跑随包示例

1. 在电脑上解压 [最新版源码 ZIP](https://github.com/lwx2008/cartoon-motion-skill/archive/refs/heads/main.zip)。检查选中的文件夹内直接有 `SKILL.md`，避免多套一层。要使用 J01–J30，请确认 `package.json` 的版本为 0.3.0 或更新，并且有 `scripts/fitness-example.cjs`。
2. 在豆包桌面端新建工作任务，选择「本地电脑」，将该文件夹设为工作目录。只给这个测试目录的访问范围。若界面没有本地执行选项，使用下文的分工方式。
3. 复制下面的任务。确认它使用的是本目录的 `scripts/render.cjs`，首次安装只需项目内的 npm 依赖。

> 你在本地电脑工作模式。请读当前目录的 SKILL.md、references/format.md 和 references/cartoon-template.md。先把 examples/month-card 里的 script.txt、story.json 复制到新的 jobs/demo-01，保持原样。检查 Node 版本，首次按 package-lock.json 安装依赖。执行 node scripts/doctor.cjs jobs/demo-01 和 npm test。通过后用自带渲染器依次做 --check、正式渲染、--review。打开验片图核对两位角色、12 次到 13 次的变化和最后的差额。把实际生成的 sample.mp4、captions.srt、timeline.json、review.jpg 路径发给我。不能执行时告诉我卡在哪一步。

4. 打开 `jobs/demo-01/sample.mp4`。看到账本由 180 元变成 195 元，月卡仍是 180 元，最后省 15 元，就说明示例跑通了。若该目录已有输出，换一个新名字。

## 再换自己的稿

在同一工作目录开新任务，替换最后的方括号。保留文案的原始数字，允许按对白拆行。

> 读当前目录的 SKILL.md，用这个动画片剪辑技能在 jobs/my-film-01 创建新片。按原稿写 script.txt，并根据原稿重新设计 story.json。先想清楚观众要看到什么变化，再选道具。先检查后渲染，回看 390 像素缩图和整片。金额或单位看不清，就在新目录修分镜再渲染。不要修改技能源码，不用外部视频生成服务。交付本地 MP4 和验片图。原稿如下
> [在此粘贴文案]

## 只能聊天时

让豆包按 [分镜格式](../references/format.md) 写出完整的 `script.txt` 和 `story.json`。将两份文件放进 `jobs/my-film-01`，在技能根目录执行[首页命令](../README.md)，把命令中的 `examples/month-card` 替换为 `jobs/my-film-01`。分镜生成和成片导出可以在不同环境完成。无需提供账号、私人资料库或整盘文件。
