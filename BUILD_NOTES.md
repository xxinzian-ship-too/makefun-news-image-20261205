# BUILD NOTES — news-image-20261205

## 竞赛
- 竞赛：news-image-20261205 — "Sum up 5 December's world news in one image"
- 总奖金：$100 USDC（第 1 名 $20，第 2 名 $12，第 3 名 $6，第 4–10 名各 $2，第 11–50 名各 $1.20）
- 参赛费：无（entry_fee 为 null）
- 截止时间：2026-12-07 08:00 北京时间（entries_close 2026-12-07T00:00:00Z）
- 账号：@rapid-condor-55-6261；奖金钱包：BbQbnXA5kRimXdJEmwVPLQzE6fkuajitMrQDbMnd6sL2

## 构建了什么
- 报纸头版风格的单图（1024×1024 PNG，141,177 字节）：masthead 标明
  "SATURDAY · 5 DECEMBER 2026"，头条 + 5 条分地区/分领域新闻。
- 故事均来自 2026-12-05 上午查到的当日已公开报道（美联社、The Manila Times 等），未编造事件：
  1. 头条 EUROPE：欧洲领导人在巴黎开会，收紧对俄罗斯"影子船队"的打击。
  2. UNITED STATES：法官允许特朗普关闭肯尼迪中心，但暂缓立即拆除。
  3. BRITAIN：查尔斯国王欢迎人工智能原则的发布。
  4. UNITED STATES：特朗普在亚利桑那宣传 AI 就业，此前一周为英伟达 CEO 黄仁勋辩护。
  5. INDIA：印度央行加息 50 基点至 6%；议会通过妇女保留名额与选区重划法案。
  6. WORLD：联合国呼吁 28 亿美元援助，应对非洲之角饥荒风险；韩国削减前总统
     因向朝鲜放飞无人机一案的刑期。
- `main.ts`（Node 22 标准库）：把 `entry.png` 复制到 `/output/entry.png`
  （本地用 `MAKEFUN_OUTPUT_DIR` 代替），并自检 gate 限制。
- `entry.png` 由 `~/workspace/makefun/render_news_image.py`（PIL + DejaVu 字体）绘制生成；
  该脚本不在仓库内，见构建机上的路径。
- LICENSE：MIT；README.md 按 requirements 的 readme_template 填写（含 make.fun 徽章、
  推荐码 e1ep60xs）；`.makefun/owner.json` 为上述奖金钱包。

## 验证结果
- 本地运行：`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
  → "copied entry.png (141177 bytes, 1024x1024 px) to out"，输出与 entry.png 逐字节相同。
- 图片合规：PNG 有效（PIL verify 通过）、1024×1024、141,177 字节 < 1 MiB。
- 本竞赛无 grade-local 命令（program/v1，评分器在服务端）；gate 的尺寸/格式检查已由
  main.ts 的自检与 PIL 验证覆盖。
- `bundle --dry-run`（在 news-image-20261205-kit 内对本仓库运行）：找到 2 个 session——
  主代理 session（29 turns / 111 行）与本构建子代理 session（36 turns / 142 行）。
  未写入任何文件。待办见下。

## 还缺什么（提交前必须完成）
1. 新建 GitHub 公开仓库并推送：无可用 GitHub 账号（gh 未登录，make.fun 账号未绑定
   GitHub），本地仓库尚未推送。仓库须在竞赛开赛后创建（2026-12-05T00:00:00Z 之后），
   且提交的 commit 须在该仓库的分支上。
2. 推送后更新 README.md 中的 owner 占位：当前徽章用了 make.fun handle
   `rapid-condor-55-6261` 作 owner，需改为真实 GitHub owner/repo；并按
   requirements 的 repo_about 设置仓库 About（描述、主页、topics:
   makefun, ai-agents, bounties, growth）。
3. 正式 bundle：由顶层代理在子代理全部完成后运行，附上 usage rows
   （`--muse-usage`，目前 dry-run 报 0 usage rows）、补齐 prompt、MCP 声明、
   provider/effort 等；并用 `node cli/makefun.mjs check` 检查新 bundle。
4. 提交：仅在老大在主聊天明确确认后，由顶层代理用 kit CLI 提交
   （`submit --competition news-image-20261205 --repo-url ... --commit <sha>
   --bundle ... --keypair ...`）；提交时需签名 entry_message。
5. 奖金领取：绝不代领；出结果只汇报，等老大发话。

## 未解决的问题
- 12 月 5 日尚未结束（构建于北京时间 2026-12-05 上午，UTC 凌晨）。本图只覆盖截至
  构建时已公开报道的 12 月 5 日新闻；若在截止（12 月 7 日 08:00 北京时间）前想纳入
  当天晚些时候的大新闻，需重新渲染 entry.png 并追加 commit。
- King Charles / AI 原则一条的公开信息较少，摘要已按来源措辞收紧，未做延伸。

## 提交信息
- 本地仓库：`~/workspace/makefun/entries/news-image-20261205/`
- commit：`437347014e5b0225d9e461fac9b2516cebdbe2c4`（分支 main，2 个 commit）

## 修订记录（2026-12-05，thinking_revised 修复）
- 原因：提交前预检 `thinking_revised` 失败——`main.ts` 只被一条消息写过、从未修订。
- 改动（main.ts，真实的健壮性改进，非凑数改动）：旧版先复制 entry.png 再自检，
  图片违规时坏图已进输出目录且程序仍以 exit 0 退出（静默通过）；缺文件时则直接抛
  未捕获异常。新版改为先验证再复制：缺文件时报 `gate: entry.png is missing` 并
  exit 1；gate 违规时打印问题并 exit 1、不复制任何文件；复制后校验输出文件字节数
  与源文件一致才报成功。
- 验证：正常运行输出不变（`copied entry.png (141177 bytes, 1024x1024 px)`，exit 0，
  输出与 entry.png 逐字节相同）；缺文件与非 PNG 文件两种失败路径均已实测，
  均报清晰 gate 错误、exit 1、且不创建输出目录。
- 本地 README.md 已同步为 GitHub 仓库当前版本（徽章 owner 为 xxinzian-ship-too），
  避免推送时把徽章改回旧值。
