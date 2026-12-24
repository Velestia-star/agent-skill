# 智能体与技能

[English](README.md) | 中文

DeepSeek Harness 的侧栏插件：自己造**子智能体**和**技能**，然后在对话里按名字调用子智能体。

面板分左右两栏：

- **子智能体（左）**——一个模型可以派人干活的具名工人：模型服务、思考强度、启动方式（`spawn` 全新对话 / `fork` 继承父对话）、工具清单、绑定的技能。
- **技能（右）**——一份普通的 `SKILL.md` 指令包，带一段模型用来判断触发的描述：可以放全局、按工作区，甚至按单个对话生效。

两栏各自独立排序：抓住卡片左侧的六点手柄上下拖动，其余卡片之间会撑开一个虚线空位，松手就插到那里。拖到另一栏不会出现空位，也不会改动那一栏。指针移出列表时虚线空位消失、不留候选位：在列表外松手不会写盘，移回列表内则继续同一次拖动。按 `Esc`、触发 pointercancel、窗口失焦或页面不可见都会取消整次拖动且不写盘。手柄是真正的按钮，点它不会打开卡片编辑。顺序写进插件存储，刷新或重启后保持。

每个对话的会话头部、三个点菜单左边还有一个 **智能体团队** 按钮。点开是当前对话的惰性只读树，根是顶层会话：有分支连线、绿色「工作中」实心点、绿色圆环「已完成」点、灰色「空闲」点、当前节点标记、工作中/已加载摘要、可滚轮滚动的树区域，以及每 5 秒刷新顶层。每行右侧显示该会话的活动轮时长和 token 总用量（拿不到时显示 `—`）。状态和时长来自实时 Session controller，子智能体完成会立刻变成已完成，运行中的时长每秒走一次；只有树的形状变化等 5 秒刷新。打开时只读第一层，所以开了很久的对话也能立刻打开；每个节点带展开按钮，按需只读该分支。点击成员会跳转到该对话，面板保持打开并跟随新对话刷新、继续显示该位置：会自动展开从根到当前节点的路径并滚动到当前位置。鼠标停在某一行上会显示该对话的开始时间，而不是指标。面板使用和内置 subagent 目录相同的菜单底色。

## 工作流

面板最上方的总览条用来切换**工作流**。一个工作流是一整套子智能体 + 技能：当前工作流决定面板里的卡片、`delegate_agent`、`/chief` 和所有对话的技能注入。当前选择全局生效，重启后保持。原有的 `agents.json` 与全局/项目/托管技能自动归入迁移生成的**默认工作流**。

- 在总览条上**新建 / 重命名 / 删除**工作流。默认工作流不能删除；删除其他工作流会一并删掉它自己的子智能体定义与独立技能副本，不影响别的工作流。
- **复制**：每张子智能体和技能卡片右上角都有复制按钮，点开后选目标工作流：
  - **子智能体**复制为独立定义：新 id、自动唯一名称（重名追加 `-2`、`-3`）。引用的技能**不会**自动复制，目标里缺的技能会在卡片上显示 `⚠`。
  - **技能**在目标工作流自己的技能目录里生成一份独立 `SKILL.md` 副本（保留描述与正文；重名追加 `-2`、`-3`）。之后改任意一边都不会同步另一边。
- **工作流本地技能**：非默认工作流只列出自己的本地技能；在那里新建、复制、编辑技能都写到 `workflows/<id>/skills/`。默认工作流保留原来的全局/项目/托管新建方式，复制进默认工作流的技能则成为工作流本地副本。所有本地技能都会注入当前工作流的每个对话（共用 24 000 字符提示预算），切换工作流时实时刷新已有会话。全局/项目技能本身仍在 DSH 的原生技能目录里，模型仍可能发现当前工作流之外的这类技能：本地注入是按工作流隔离数据，不是文件系统沙箱。
- **CI 门禁**：每个工作流都可以在「编辑工作流」里写一段 CI 门禁（`ciGate`，上限 8 000 字符，可每行一条命令或规则）。当前工作流的门禁会作为独立的提示词段落注入该工作流的所有会话和子智能体：在声称完成、提交评审、合并或发布前必须逐条落实，涉及命令的要实际执行并附上命令原文、完整输出和退出码。切换工作流或修改当前工作流的门禁时，已有会话会立即刷新提示词。门禁是提示词约束，不是插件自动执行的进程；需要执行命令的会话仍要具备相应工具。

## 依赖

- 带 Web UI 的 DeepSeek Harness（面板是 Client slot 入口）。
- `subagents` 服务与两个本地后端：`@deepseek-ai/dsh-subagent-spawn-in-process`（`spawn`）、`@deepseek-ai/dsh-subagent-fork-in-process`（`fork`）。默认 profile 两个都带。
- 技能文件系统 provider（`@deepseek-ai/dsh-skill-filesystem`），技能才会进入正常的模型目录。

## 安装

在这个目录里把 bundle 装进当前 profile：

```bash
dsh plugin install /absolute/path/to/dsh-agent-skill
```

或者把目录交给 Harness 的插件管理器（`install_bundle`）。bundle 只注册一行 `dsh-agent-skill`，由它挂上 Host 路由和 Client 面板。

装完还要确认这个 bundle 在 `dsh.profile.bundles` 里被选中（`plugin_manager set_bundle`）：只装依赖时侧栏入口会出现，但 Host 半边（路由、`delegate_agent`、技能注入）只有 bundle 行启用才会加载。改了插件自己的 JavaScript 之后需要重启 Harness。

## 使用

### 1. 新建子智能体

左侧栏打开 **Agent & Skill**，在「子智能体」里点 **新建**：

| 字段 | 含义 |
|---|---|
| 名称 | 对话里用它调用。唯一，调用形如 `delegate_agent(agent: "名称", …)`。 |
| 显示名 | 可选，给人看。 |
| 描述 | 可选，会写进工具说明，让模型知道这个工人适合干什么。 |
| 启动方式 | `spawn` 开一段空对话（最省钱，任务要写完整）；`fork` 把父对话已完成的回合带给子智能体（接着当前对话干）。 |
| 模型服务 / 模型 | 可选覆盖；两个都空就跟随当前会话的路由。 |
| 思考强度 | 可选，选项来自模型自己的能力元数据。 |
| 工具清单 | 默认全部工具；勾选后清单是**精确的**：子智能体看不到清单之外的工具，执行时也会被拦。`delegate_agent` 会出现在勾选列表里，受限的经理可以显式勾上；它不会自动加入，所以清单里没勾的 worker 不能自派子智能体。 |
| 技能 | 勾选的技能会在子智能体开跑前，把整份指令正文注入它的提示词。 |
| 附加指令 | 可选，写这个子智能体的做事习惯。 |

然后在任意对话里直接说，或者让模型自己判断：

```text
把 src/app.ts 的复查派给子智能体「code-reviewer」。
```

模型会调用 `delegate_agent`，通过 `ctx.subagents` 起子会话并拿回它的 session id；子智能体跑完后运行时会通知父会话。

#### 硬触发：`/chief <任务>`

不想让主模型判断要不要委派时，直接在输入框敲斜杠命令：

```text
/chief 把设置页的保存按钮改成 loading 态，只动 src/settings.tsx，回报交付物/证据/遗留
```

`/chief` 会在 Host 侧直接启动名为 `chief` 的子智能体（也认显示名和唯一前缀），跳过模型回合，返回一条带子会话 id 的命令结果；子智能体跑完后把结果发回本会话。技能注入、模型路由、委派深度、工具清单都和 `delegate_agent` 走同一条路径。输入为空返回 `用法：/chief <任务>`；找不到该子智能体时列出可用的名字。

### 2. 新建技能

在「技能」里点 **新建**：

| 字段 | 含义 |
|---|---|
| 技能名 | 与文件目录同名。英文小写字母、数字、连字符（`a-z0-9-`，最长 63）。 |
| 描述 | 必填。模型据此判断何时触发。 |
| 适用场景 | 可选，补充触发条件（写进 `whenToUse`）。 |
| 创建位置 | **全局**——所有工作区可用。**项目**——只在你选的工作区/对话里。非默认工作流显示**当前工作流**：技能只属于这个工作流。 |
| 指令内容 | 模型要照做的正文。 |

项目技能会展开工作区树：

- **下一个新对话也能用（推荐）**——写进 `<项目根>/.dsh/skills/<技能名>/SKILL.md`，项目根是所选工作区最近的 `.git` 祖先（没有则用工作区本身），与正规技能 provider 的发现规则一致；当前和之后这个项目的对话都能用上。
- **只在这些对话里用**——技能留在插件的托管存储里，只通过按 agent 的 system prompt 段落注入给勾选的会话，不碰工作区。

编辑器会在工作区目录位于项目根之下时显示解析出的项目根，并预览真正要写入的文件路径。

### 3. 给子智能体配技能

在子智能体编辑器的「技能」里勾选。派活时 Host 会读每一份外部 `SKILL.md`，把正文（合计上限 24 000 字符）拼在子智能体提示词前面，再接上任务。工作流本地技能已经通过会话的提示段落送达，子智能体不会再收到一份重复内容。

## 数据放在哪

| 数据 | 位置 |
|---|---|
| 工作流元数据 | `<dshHome>/agent-skill/workflows.json` —— `{ "version": 1, "activeId": "default", "workflows": [{ "id", "name", "description", "ciGate", "skillRank", … }] }` |
| 默认工作流的子智能体定义 | `<dshHome>/agent-skill/agents.json` —— `{ "version": 1, "agents": [...], "rank": [agentId, …] }`，`rank` 是顶层展示顺序，每次写盘时 `agents` 数组本身也会按这个顺序重排 |
| 其他工作流的子智能体定义 | `<dshHome>/agent-skill/workflows/<工作流 id>/agents.json` —— 结构相同 |
| 工作流本地技能 | `<dshHome>/agent-skill/workflows/<工作流 id>/skills/<技能名>/SKILL.md`（包括复制进默认工作流的技能） |
| 默认工作流的技能绑定 | `<dshHome>/agent-skill/skills.json` —— `{ "version": 1, "bindings": {…}, "rank": [技能名, …] }`，`rank` 是默认工作流的顶层展示顺序；非默认工作流使用各自的 `skillRank` |
| 按对话生效的技能正文 | `<dshHome>/agent-skill/managed-skills/<技能名>/SKILL.md` |
| 全局技能 | `<dshHome>/skills/<技能名>/SKILL.md`（以及 `<agentsHome>/skills`） |
| 项目技能 | `<项目根>/.dsh/skills/<技能名>/SKILL.md`（最近的 `.git` 祖先） |

排序规则：

- 新建的子智能体/技能追加到 `rank` 末尾。
- 改名保持原位：子智能体用不随改名变化的稳定 id；技能改名时在 `rank` 里把旧名原位替换成新名。
- 删除时从 `rank` 移除该项，其余项的相对顺序不变。
- `rank` 缺失或非法（不是数组、含非字符串、重复、未知 key）时，保留每个有效 key 的首次出现，未覆盖的项按基础顺序补到末尾——子智能体用 `agents` 数组顺序，技能用名字的 `localeCompare` 字母序。读取时应用同一套归一化，保存、删除或排序写盘前再应用一次，旧文件会被重写成完整顺序。
- 旧的逐行 `order` 字段和旧顶层技能 `order` 映射一律忽略：不参与排序、不做迁移；下次写盘时会消失。

这些外部根目录是 `@deepseek-ai/dsh-skill-filesystem` 扫描全局与项目来源时用的位置（它自己的 custom / bundled 根不在管理范围内），所以写在这里的技能不需要第二个 provider 就能进模型目录。默认工作流的面板也会列出插件之外创建的技能。工作流本地文件不在这些原生根目录里，由插件通过自己的会话提示段落注入。

## HTTP 接口

所有路由都限制在本机 loopback（或已配对设备）请求，并要求同源浏览器标记：

| 方法 | 路由 | 用途 |
|---|---|---|
| `GET` | `/api/dsh-agent-skill/state` | 当前工作流的子智能体和技能、全部工作流摘要、模型、工具、工作区、会话、路径。`?part=core` 只返回首屏核心（不含 `models`/`sessions`），`?part=lists` 单独返回 `{ models, sessions }`；不带 `part` 仍返回完整载荷。`fresh=1` 跳过缓存。 |
| `GET` | `/api/dsh-agent-skill/team?sessionId=&parentId=` | 子智能体树的一层，并返回根到当前的 `trail`；不给 `parentId` 读根层，给了就展开该分支 |
| `GET` | `/api/dsh-agent-skill/model?provider=&model=` | 某条模型路由的思考强度与上下文窗口 |
| `GET` | `/api/dsh-agent-skill/skill?path=` | 读取托管根目录内的一份 `SKILL.md` |
| `POST` | `/api/dsh-agent-skill/agents/save` | 新建或更新子智能体 |
| `POST` | `/api/dsh-agent-skill/agents/delete` | 删除子智能体 |
| `POST` | `/api/dsh-agent-skill/agents/arrange` | 保存子智能体顺序（`{ ids }`，当前全部 agent id 的一个完整排列；载荷不合法返回 `400 invalid-arrangement`，其他 HTTP 方法返回 `405`） |
| `POST` | `/api/dsh-agent-skill/skills/save` | 写入技能及其绑定 |
| `POST` | `/api/dsh-agent-skill/skills/delete` | 删除技能与插件为它写过的文件 |
| `POST` | `/api/dsh-agent-skill/skills/arrange` | 保存技能顺序（`{ names }`，当前全部技能名的一个完整排列；载荷不合法返回 `400 invalid-arrangement`，其他 HTTP 方法返回 `405`） |
| `POST` | `/api/dsh-agent-skill/workflows/save` | 新建（`{ name, description?, ciGate?, activate? }`）或重命名/改说明/改门禁（`{ id, name, description?, ciGate? }`）工作流；`ciGate` 省略时保留原值，传空字符串清空 |
| `POST` | `/api/dsh-agent-skill/workflows/activate` | 把 `{ id }` 设为全局当前工作流 |
| `POST` | `/api/dsh-agent-skill/workflows/delete` | 删除一个非默认工作流（`{ id }`）及其本地数据 |
| `POST` | `/api/dsh-agent-skill/workflows/copy` | 复制到另一个工作流：`{ kind: "agent", sourceWorkflowId, targetWorkflowId, id }` 或 `{ kind: "skill", sourceWorkflowId, targetWorkflowId, name }` |

面板首屏和新建/切换/删除/复制工作流只读取 `part=core` 的核心状态；模型目录与会话选择列表由 `part=lists` 在后台单独载入后合并。会话标题按 id 复用，普通刷新只补新会话，手动刷新（`fresh=1`）才全量重读，因此不会每次操作都重扫整个会话语料。

## 模型侧工具

全局注册一个工具：`delegate_agent`。

```json
{
  "agent": "code-reviewer",
  "description": "复查当前改动",
  "prompt": "给子智能体的完整、自洽的任务。",
  "cwd": "可选的工作目录"
}
```

`agent` 接受配置名、显示名，或二者之一的唯一前缀（`chief` 会解析到 `chief-of-staff`，`幕僚长` 同样命中）。前缀有歧义时会报出全部候选，而不是随便挑一个。

如实说明的限制：

- `spawn` 子智能体看不到这段对话，任务提示必须自洽；要让子智能体接着已完成的回合干，选 `fork`。
- 每次保存后工具枚举会刷新，新建的子智能体无需重启即可调用；但插件自身 JavaScript 的改动仍需重启 Harness。
- 子智能体的工具清单按 DSH 当前的 `tools.getAll(agent)` / `tools.restrict` 接口读取并约束两次：清单收窄到子智能体作用域（模型看不到越界工具），`ctx.tools.guard` 在执行时拒绝越界调用。规则在 activation **之前**预留并持久化；冷恢复会用新的 Agent 对象重新安装作用域限制，因此续聊的子智能体仍受同一清单约束。旧版 `allow: null` 的子会话记录会在定义已有清单时采用该清单。若 DSH 拒绝 allow 掩码（比如选到了仅本层可见的工具），会退化为对已提供工具集的 deny 掩码；guard 仍是兜底。
- 子智能体只有在工具清单不受限（全部工具），或清单**显式**包含 `delegate_agent`，且当前深度下确实还有可派发的子智能体定义时，才会看到并调用 `delegate_agent`；否则由 `restrict` 隐藏、由 guard 拒绝。“不许自派”因此是运行时边界，不再靠提示词；受限 worker 的清单不会被隐式塞入 `delegate_agent`，受限经理可以在勾选列表里显式勾上它。
- 传给 `ctx.subagents` 的委派深度会先经过 `subagents.resolveMaxDepth(...)`。定义里的 `maxDepth` 会原样传给它，因此优先于 Host 的 `subagent.maxDepth`；后者是委派工具省略自身上限时的默认值。`maxDepth` 是**被派发目标**的绝对树深度上限（根会话为 0）；可见性检查使用同一规则，因此深度 2 的经理仍可启动深度 3 的 worker。
- PTC root 下 `tools.getAll()` 只报告 `run_code`，所以勾选列表无法枚举底层工具，已有定义仍需保存白名单工具名；限制作用于底层 binding，guard 放行外层 `run_code`，再按真实工具名检查每次内层调用。
- 技能正文以提示词注入，单次委派共享 24 000 字符上限；过长会截断并留下标记。
- 单份 `SKILL.md` 上限 48 KiB，每个 frontmatter 字段上限 4 000 字节；编辑器显示字节数，Host 在超限时直接拒绝，不会写出一个 provider 会静默跳过的技能。
- 按对话生效的技能是提示词段落，不是目录项：模型会收到指令，但不会在 `skill` 工具目录里看到它；项目/全局技能则按正常目录被发现。
- 删除技能只删本插件为它写过的文件，以及卡片上显示的那一个文件；其他工作区/根目录的同名技能不会被碰。新建或改名撞上已有名字会返回 `duplicate-skill`。
- 同名技能里项目定义优先于全局，和 provider 的 rank 顺序一致。
- 技能发现只扫一层（`<root>/<name>/SKILL.md` 或 `<root>/<name>.md`），项目根是会话 cwd 最近的 `.git` 祖先——面板写盘时用同一规则。

## 开发

```text
dsh-agent-skill/
├── package.json        bundle 清单（`dsh.bundle.patch`、`dsh.client`）
├── cordis.patch.yml    插入插件行
├── index.js            Host 半边：存储、路由、委派工具、技能注入
├── client.js           Client 半边：侧栏入口 + 双栏面板
├── locale/{en,zh}.json 插件管理器的展示信息
└── icon.svg            原创图标
```

两边都是朴素 JavaScript：没有构建步骤、不重复安装 React、不 import 任何 Harness Client 包。面板只用 `--dsw-alias-*` 主题 token 配色。

Host 半边带一套桩上下文测试，不碰真实 profile：用假 web server、工作区注册表、会话查询、模型注册表和 subagent 注册表驱动 `apply()`，逐项断言路由、技能文件、按对话注入和 `delegate_agent` 的行为。

```bash
npm test          # node --test test/host.test.mjs
```

## 许可

MIT，见 [LICENSE](LICENSE)。
