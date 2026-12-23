# 训练手记：30 个新增原创动效分镜（J01–J30）

2026-12-20 本地逐片研究鲸言鲸语（43 条可见作品）后形成的原创健身解释场景；只学习动作、先后次序和视觉关系，不包含原作者的角色、原片、声音、截图或私人后台数据。来源仅作学习致谢，非联名授权。新增例子包含旧手法的延伸，不声称 30 种都是独立新技法。本地试用，尚待创作者逐例验收。

旧 26 个案例及 v0.2.0 的六种手势完整保留。新例子为本公开渲染器原生 story 格式：每份 JSON 中有 `script` 和 `story`（可直接用作 script.txt / story.json）。`referenceFrames` 是本地参考时长，而非最终时长；以实际人声重新对时。新稿要重新设计道具、数据和动作，不能把示例当真实训练记录或盲目套用。

## 一键试跑

在技能根目录运行：

```sh
node scripts/fitness-example.cjs J01 jobs/j01
node scripts/render.cjs jobs/j01 --check
node scripts/render.cjs jobs/j01
node scripts/render.cjs jobs/j01 --review
```

首次运行遵循根目录 README 的依赖和语音要求。不要覆盖已有任务目录。新示例是物件图解，精确人体运动必须另找可靠动作依据。

| 编号 | 画面手法 | 示例口播 |
| --- | --- | --- |
| [J01](../../examples/fitness-j/J01.json) | 上次留下，这次接写 | 同样的重量，最后一组从八个变成九个。 |
| [J02](../../examples/fitness-j/J02.json) | 缺几格就差几步 | 三组都能稳稳到十二个，再看下一档。 |
| [J03](../../examples/fitness-j/J03.json) | 同题只改一个条件 | 第一组已经够了，夹子挪到末组看。 |
| [J04](../../examples/fitness-j/J04.json) | 两件事共用一条刻度 | 少去的那一天，计划还在，下面空了一格。 |
| [J05](../../examples/fitness-j/J05.json) | 抽出一行，放回原位 | 展开周二，今晚加班，原来的训练挪到周三。 |
| [J06](../../examples/fitness-j/J06.json) | 只把改动传下去 | 周二改练周三。周四那项跟着挪，周一留在原处。 |
| [J07](../../examples/fitness-j/J07.json) | 一个错误催生一件工具 | 只记重量，两次一模一样。补次数，再补借没借力。 |
| [J08](../../examples/fitness-j/J08.json) | 把原件和读数连在一起 | 先看单位。每百克写着十二克，这次吃了五十克。 |
| [J09](../../examples/fitness-j/J09.json) | 拆出几层，逐层对号 | 横杆二十公斤，两边各五公斤。合起来三十公斤。 |
| [J10](../../examples/fitness-j/J10.json) | 换主语，沿原路再演 | 都到了同一高度。先动的是哑铃，还是身体？ |
| [J11](../../examples/fitness-j/J11.json) | 两边各留一件证物 | 计划三组，录像只找到两组。第三组还要核对。 |
| [J12](../../examples/fitness-j/J12.json) | 让道具接管下一格 | 日志退到后面，沿着同一只秒表进入组间休息。 |
| [J13](../../examples/fitness-j/J13.json) | 先选一次，看完再选 | 先投一次，看到后两组，再决定要不要改选。 |
| [J14](../../examples/fitness-j/J14.json) | 同一件事，分人说清 | 把两晚的课表压上去，只在真有空的日子排训练。 |
| [J15](../../examples/fitness-j/J15.json) | 先看动作，后翻名牌 | 同机位、同一动作幅度。先看回程的快慢，再揭开重量。 |
| [J16](../../examples/fitness-j/J16.json) | 举牌前后重算 | 这个月进馆十四次，挑出其中真正练腿的四次。 |
| [J17](../../examples/fitness-j/J17.json) | 主线照走，旁边答疑 | 歇一会儿，顺便看一下上组成绩。秒表一直走。 |
| [J18](../../examples/fitness-j/J18.json) | 从终点倒推 | 七点离馆。预留换衣时间，往回排训练和热身。 |
| [J19](../../examples/fitness-j/J19.json) | 桌面装不下 | 想再加十分钟侧举？六十分钟里，得留一项到下次。 |
| [J20](../../examples/fitness-j/J20.json) | 把开场收进一张照片 | 把这次的定格也放进训练记录，下一次有东西可对照。 |
| [J21](../../examples/fitness-j/J21.json) | 同一块地方有两个条件 | 我有三个晚上，搭子有两个。能一起练的是周四。 |
| [J22](../../examples/fitness-j/J22.json) | 两种算法对同一笔账 | 单次二十，月卡一百二。第六次刚好一样，第七次才省。 |
| [J23](../../examples/fitness-j/J23.json) | 扇开再收拢 | 器械在排队。拉力带和哑铃都有空，这组先拿哑铃。 |
| [J24](../../examples/fitness-j/J24.json) | 点亮谁，谁接活 | 三种都能练。今天能用中间这台，先看这一枚插销。 |
| [J25](../../examples/fitness-j/J25.json) | 物件先定，字分拍落 | 这组做完了。下一组之前，歇多久？ |
| [J26](../../examples/fitness-j/J26.json) | 钩子固定，纸页飞过 | 周二突然重了点。把整周摊开，没称的那天留空。 |
| [J27](../../examples/fitness-j/J27.json) | 只揭开被问的那一格 | 十个、八个，一次掀开一张遮签。 |
| [J28](../../examples/fitness-j/J28.json) | 把凑数的那几张挑出来 | 十个都记下来。八个自己做的，最后两个有人扶。 |
| [J29](../../examples/fitness-j/J29.json) | 把一句大话送到现场 | 控制下放，怎么才算控制住了？看它是掉下去，还是慢慢放回去。 |
| [J30](../../examples/fitness-j/J30.json) | 原景在动，标注晚到 | 先看一遍。再看拉杆回去的路，黄点在哪儿停了一下？ |
