window.__ModuleLoader__.load({
  id: 'dsh-agent-skill',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React

    const PANEL_ID = 'agent-skill'
    const NS = 'dsh-agent-skill'
    const API_STATE = '/api/dsh-agent-skill/state'
    const API_STATE_CORE = `${API_STATE}?part=core`
    const API_STATE_LISTS = `${API_STATE}?part=lists`
    const API_MODEL = '/api/dsh-agent-skill/model'
    const API_TEAM = '/api/dsh-agent-skill/team'
    const API_AGENT_SAVE = '/api/dsh-agent-skill/agents/save'
    const API_AGENT_DELETE = '/api/dsh-agent-skill/agents/delete'
    const API_AGENT_ARRANGE = '/api/dsh-agent-skill/agents/arrange'
const API_SKILL_SAVE = '/api/dsh-agent-skill/skills/save'
const API_SKILL_DELETE = '/api/dsh-agent-skill/skills/delete'
const API_SKILL_ARRANGE = '/api/dsh-agent-skill/skills/arrange'
const API_WORKFLOW_SAVE = '/api/dsh-agent-skill/workflows/save'
const API_WORKFLOW_ACTIVATE = '/api/dsh-agent-skill/workflows/activate'
const API_WORKFLOW_DELETE = '/api/dsh-agent-skill/workflows/delete'
const API_WORKFLOW_COPY = '/api/dsh-agent-skill/workflows/copy'
    /** Set in apply(); SessionTarget is a SessionId or a subagent address. */
    let teamOpenSession = null
    /**
     * The team panel is a native <dialog> rendered inside the conversation
     * header slot. Opening a member switches Session, and the new header may
     * mount a fresh AgentTeamButton, so the panel would vanish. A short-lived
     * hand-off flag lets the button of the target Session reopen it exactly
     * once; the flag is keyed so no other Session can consume it.
     */
    let teamReopenPending = false
    let teamReopenFor = ''
    let teamReopenTimer = 0
    const requestTeamReopen = (sessionId) => {
      teamReopenPending = true
      teamReopenFor = sessionId
      try {
        window.clearTimeout(teamReopenTimer)
      } catch {
        /* ignore */
      }
      try {
        teamReopenTimer = window.setTimeout(() => {
          teamReopenPending = false
          teamReopenFor = ''
        }, 8000)
      } catch {
        /* ignore */
      }
    }
    const consumeTeamReopen = (sessionId) => {
      if (!teamReopenPending || teamReopenFor !== sessionId) return false
      teamReopenPending = false
      teamReopenFor = ''
      try {
        window.clearTimeout(teamReopenTimer)
      } catch {
        /* ignore */
      }
      return true
    }

    /* ------------------------------------------------------------ locale */

    const ZH = {
      'panel.title': 'Agent & Skill',
      'panel.subtitle': '在这里造子智能体与技能，然后在对话里按名字调用。',
      'panel.agents': '子智能体',
      'panel.skills': '技能',
      'panel.agents.hint': '对话里用 delegate_agent 按名字调用',
      'panel.skills.hint': '子智能体启动前会先读这些指令',
      'panel.callhint': '调用方式',
      'panel.copyHint': '复制',
      'panel.copyTemplate': 'delegate_agent(agent: "<名称>", prompt: "…")',
      'team.button': '智能体团队',
      'team.title': '智能体团队',
      'team.summary': '{running} 工作中 · {total} 个',
      'team.running': '工作中',
      'team.idle': '空闲',
      'team.done': '已完成',
      'team.current': '当前',
      'team.currentSession': '当前会话',
      'team.main': '主会话',
      'team.empty': '当前对话还没有子智能体。',
      'team.emptyBranch': '无子智能体',
      'team.expand': '展开',
      'team.collapse': '收起',
      'team.openSession': '点击打开该对话',
      'team.thinkingTime': '思考时间',
      'team.tokens': 'Token 用量',
      'team.startedAt': '开始时间',
      'team.error': '读取智能体团队失败',
      'team.retry': '重试',
      'team.loading': '读取中…',
      'team.truncated': '节点较多，只显示前 {count} 个。',
      'team.close': '关闭',
      'team.refresh': '刷新',
      'team.diagnostic': '目录异常：{reason}',
      'team.timeout': '读取超时，先显示无。',
      'error.missing-session': '拿不到当前会话 ID。',
      'error.team-unavailable': '智能体团队暂时读不到，稍后重试。',
      'panel.sortHint': '拖动排序',
      'panel.sortSlot': '放到这里',
      'panel.copied': '已复制',
      'panel.refresh': '刷新',
      'panel.loading': '正在读取…',
      'panel.loadingHint': '首次打开需要从 Host 取回子智能体、技能和工作流；模型与对话列表随后在后台载入。',
      'panel.error': '读取失败',
      'panel.errorHint': '检查插件是否已启用，然后重试。',
      'panel.retry': '重试',
      'panel.count': '{n} 个',
      'panel.empty.agents': '还没有子智能体。',
      'panel.empty.agentsHint': '新建一个，写清它用什么模型、带哪些技能、能碰哪些工具，对话里就能按名字派活。',
      'panel.empty.skills': '还没有技能。',
      'panel.empty.skillsHint': '技能就是一份 SKILL.md 指令，子智能体运行时会先读它，再干活。',
      'panel.host': 'Host 存储',
      'panel.globalRoot': '全局技能目录',
      'panel.id': 'ID',
      'panel.path': '路径',
      'panel.noSkills': '未绑定技能',
      'panel.allTools': '全部工具',
      'panel.toolCount': '{n} 个工具',
      'panel.usedBy': '被 {n} 个子智能体使用',
      'panel.missingSkill': '技能已不存在',
      'panel.live': '进行中',
      'panel.sessionCount': '{n} 个对话',
      'lists.modelLoading': '模型列表加载中…',
      'lists.sessionLoading': '对话列表加载中…',
      'lists.failed': '列表加载失败，点右上角「刷新」重试。',

      'agent.new': '新建子智能体',
      'agent.edit': '编辑子智能体',
      'agent.field.name': '名称',
      'agent.field.nameHint': '对话里用它调用，唯一',
      'agent.field.namePlaceholder': 'code-reviewer',
      'agent.field.displayName': '显示名',
      'agent.field.displayNameHint': '可选，给人看',
      'agent.field.displayNamePlaceholder': '代码审查',
      'agent.field.description': '描述',
      'agent.field.descriptionHint': '可选，模型决定何时派给它',
      'agent.field.descriptionPlaceholder': '专门复查改动、找回归风险',
      'agent.field.mode': '启动方式',
      'agent.field.modeHint': '决定子智能体拿到什么上下文',
      'agent.field.maxDepth': '最大委派深度',
      'agent.field.maxDepthHint': '根会话深度为 0；0 表示这个子智能体不能被派发。要禁止它继续派生子智能体，请用工具白名单：受限清单不会自动包含 delegate_agent。',
      'agent.field.provider': '模型服务',
      'agent.field.model': '模型',
      'agent.field.modelHint': '继承＝跟随当前会话',
      'agent.field.effort': '思考强度',
      'agent.field.effortHint': '按任务难度平衡成本',
      'agent.field.effortInherit': '跟随模型默认',
      'agent.field.effortLoading': '读取中…',
      'agent.field.effortUnavailable': '这个模型没有可选强度，按默认跑。',
      'agent.field.tools': '工具清单',
      'agent.field.toolsHint': '勾选后子智能体只能看到这些工具；要允许它继续派生子智能体，请勾选 delegate_agent',
      'agent.field.toolsAll': '全部工具（推荐）',
      'agent.field.toolsFilter': '筛选工具…',
      'agent.field.toolsEmpty': '没有匹配的工具',
      'agent.field.skills': '技能',
      'agent.field.skillsHint': '运行前把技能正文注入子智能体',
      'agent.field.skillsEmpty': '还没有技能，先到右边新建一个。',
      'agent.field.skillsMissing': '这个技能已不存在，保存时会保留名字但不注入正文。',
      'agent.field.systemPrompt': '附加指令',
      'agent.field.systemPromptHint': '可选，写在这个子智能体的做事习惯',
      'agent.field.systemPromptPlaceholder': '先读改动，再跑测试，最后给结论……',
      'agent.mode.spawn': 'spawn · 全新对话',
      'agent.mode.spawnHint': '空上下文，任务要写完整。最省钱。',
      'agent.mode.fork': 'fork · 继承父对话',
      'agent.mode.forkHint': '带上当前对话已完成的回合，适合接着干。',
      'agent.model.inherit': '继承当前会话',
      'agent.advanced': '高级',

      'skill.new': '新建技能',
      'skill.edit': '编辑技能',
      'skill.field.name': '技能名',
      'skill.field.nameHint': '与文件目录同名，英文小写 + 连字符',
      'skill.field.namePlaceholder': 'code-review',
      'skill.field.description': '描述',
      'skill.field.descriptionHint': '模型据此判断何时触发',
      'skill.field.descriptionPlaceholder': '按清单复查改动，输出必须修的问题',
      'skill.field.whenToUse': '适用场景',
      'skill.field.whenToUseHint': '可选，补充触发条件',
      'skill.field.whenToUsePlaceholder': '用户要求复查 PR、改动或回归风险时',
      'skill.field.scope': '创建位置',
      'skill.field.scope.global': '全局技能',
      'skill.field.scope.globalHint': '所有工作区的对话都能用',
      'skill.field.scope.project': '项目技能',
      'skill.field.scope.projectHint': '只在你选的工作区/对话里出现',
      'skill.field.workspaces': '工作区与对话',
      'skill.field.workspacesHint': '项目技能至少选一个工作区',
      'skill.field.workspacesEmpty': '左侧栏还没有工作区。',
      'skill.field.content': '指令内容',
      'skill.field.contentHint': '正文，模型按它执行',
      'skill.field.contentSize': '{n} / 49152 字节',
      'skill.field.contentPlaceholder': '## 步骤\n1. 先读 diff\n2. 再找回归风险\n3. 输出必须修的问题清单',
      'skill.workspace.nextNew': '下一个新对话也能用（推荐）',
      'skill.workspace.nextNewHint': '写进该工作区的 .dsh/skills，之后的对话都带上。',
      'skill.workspace.sessions': '只在这些对话里用',
      'skill.workspace.sessionsHint': '只注入勾选的对话，不写进工作区。',
      'skill.workspace.sessionsPick': '至少勾选一个对话',
      'skill.workspace.sessionsAll': '全选',
      'skill.workspace.sessionsNone': '该工作区还没有对话',
      'skill.workspace.target': '写入位置',
      'skill.workspace.managed': '托管存储（仅选定对话可见）',
      'skill.scope.globalBadge': '全局',
      'skill.scope.projectBadge': '项目',
      'skill.scope.workflowBadge': '工作流',
      'skill.source.managed': '托管',
      'skill.source.filesystem': '文件',
      'skill.source.workflow': '独立副本',
      'skill.field.scope.workflow': '当前工作流',
      'skill.field.scope.workflowHint': '只属于当前工作流；复制到其他工作流会生成独立 SKILL.md 副本，不会写入全局/项目目录。',
      'skill.workflow.managed': '当前工作流技能目录',
      'skill.workflow.targetHint': '写入当前工作流的技能目录，仅当前工作流可用',

      'workflow.title': '工作流总览',
      'workflow.hint': '切换后，对话里的子智能体和技能都只使用当前工作流',
      'workflow.new': '新建工作流',
      'workflow.edit': '编辑工作流',
      'workflow.delete': '删除工作流',
      'workflow.active': '当前',
      'workflow.agents': '{n} 个子智能体',
      'workflow.skills': '{n} 个技能',
      'workflow.name': '工作流名称',
      'workflow.namePlaceholder': '例如：视频制作、后端开发',
      'workflow.description': '说明',
      'workflow.descriptionPlaceholder': '可选：这个工作流适合做什么',
      'workflow.ciGate': 'CI 门禁',
      'workflow.ciGatePlaceholder': '每行一条命令或一段规则，例如：\nnpm run typecheck\nnpm test\nnpm run build',
      'workflow.ciGateHint': '本工作流所有会话共享；声称完成、提交评审前必须逐条落实并附命令与退出码',
      'workflow.ciBadge': 'CI 门禁',
      'workflow.newTitle': '新建工作流',
      'workflow.editTitle': '编辑工作流',
      'workflow.deleteTitle': '删除工作流',
      'workflow.deleteConfirm': '删除工作流「{name}」？它里面的子智能体和独立技能副本会一起删除，其他工作流不受影响。',
      'workflow.deleteConfirmLabel': '删除工作流',
      'workflow.copyTitle': '复制到其他工作流',
      'workflow.copyAgent': '复制子智能体「{name}」',
      'workflow.copySkill': '复制技能「{name}」',
      'workflow.copyTarget': '选择目标工作流',
      'workflow.copyHintAgent': '复制一份独立定义；引用的技能不会自动复制，目标工作流缺少的技能会在卡片上告警。',
      'workflow.copyHintSkill': '在目标工作流创建一份独立 SKILL.md 副本；同名时自动追加 -2、-3。',
      'workflow.copyEmpty': '还没有其他工作流。先新建一个工作流，再复制。',
      'workflow.copied': '已复制「{name}」到「{target}」',
      'workflow.saved': '工作流已保存',
      'workflow.deleted': '工作流已删除',
      'workflow.copyFailed': '复制失败',
      'workflow.errorName': '工作流名称不能为空。',
      'workflow.errorDuplicate': '已有同名工作流。',
      'workflow.errorLast': '至少要保留一个工作流。',
      'workflow.errorDefault': '默认工作流不能删除。',
      'workflow.errorNotFound': '工作流不存在，刷新后重试。',
      'workflow.errorCopySame': '不能复制到源工作流。',

      'action.new': '新建',
      'action.save': '保存',
      'action.saving': '保存中…',
      'action.cancel': '取消',
      'action.edit': '编辑',
      'action.delete': '删除',
      'action.copy': '复制到其他工作流',
      'action.confirm': '确认删除',
      'action.expand': '展开',
      'action.collapse': '收起',
      'action.selectAll': '全选',
      'action.clearAll': '清空',

      'error.agent-name-required': '名称不能为空。',
      'error.agent-name-too-long': '名称最长 48 个字符。',
      'error.agent-name-invalid': '名称里不能有斜杠。',
      'error.agent-name-taken': '这个名称已经被别的子智能体用了。',
      'error.invalid-skill-name': '技能名只能用英文小写字母、数字和连字符。',
      'error.description-required': '描述不能为空，模型靠它判断何时触发。',
      'error.workspace-required': '项目技能至少要选一个工作区。',
      'error.model-provider-required': '选了模型就必须同时选模型服务。',
      'error.forbidden': '请求被安全策略拦下了。',
      'error.invalid-json': '请求格式不对。',
      'error.request-failed': '操作失败，稍后再试。',
      'error.offline': 'Host 没有响应。',
      'error.session-required': '至少选一个对话，或改成「下一个新对话」。',
      'error.duplicate-skill': '同名技能已存在。',
      'error.skill-too-large': '技能正文超过 48 KiB，写进去模型也会读不到，请精简。',
      'error.description-too-long': '描述太长（上限 4000 字节）。',
      'error.when-to-use-too-long': '适用场景太长（上限 4000 字节）。',
      'error.workspace-unknown': '这个工作区不在注册表里，刷新后重选。',
      'error.invalid-delete-target': '删除目标不是技能文件。',
      'error.invalid-arrangement': '顺序数据不对，刷新后重试。',
      'error.arrange-failed': '排序保存失败。',
      'error.workflow-name-required': '工作流名称不能为空。',
      'error.workflow-name-taken': '已有同名工作流。',
      'error.workflow-not-found': '工作流不存在，刷新后重试。',
      'error.workflow-required': '请选择工作流。',
      'error.workflow-ci-invalid': 'CI 门禁内容格式不对。',
      'error.workflow-ci-too-long': 'CI 门禁内容太长（上限 8000 字符）。',
      'error.default-workflow-immutable': '默认工作流不能删除。',
      'error.last-workflow': '至少要保留一个工作流。',
      'error.copy-same-workflow': '不能复制到同一个工作流。',
      'error.copy-kind-required': '复制类型不对。',
      'error.agent-not-found': '源工作流里找不到这个子智能体。',
      'error.skill-not-found': '源工作流里找不到这个技能。',
      'toast.savedAgent': '子智能体已保存',
      'toast.deletedAgent': '子智能体已删除',
      'toast.savedSkill': '技能已保存',
      'toast.deletedSkill': '技能已删除',
    }

    const EN = {
      'panel.title': 'Agent & Skill',
      'panel.subtitle': 'Build subagents and skills here, then call them by name in a conversation.',
      'panel.agents': 'Subagents',
      'panel.skills': 'Skills',
      'panel.agents.hint': 'Call one with delegate_agent',
      'panel.skills.hint': 'Read before a subagent starts',
      'panel.callhint': 'Call',
      'panel.copyHint': 'Copy',
      'panel.copyTemplate': 'delegate_agent(agent: "<name>", prompt: "…")',
      'team.button': 'Agent team',
      'team.title': 'Agent team',
      'team.summary': '{running} running · {total} total',
      'team.running': 'Running',
      'team.idle': 'Idle',
      'team.done': 'Completed',
      'team.current': 'Current',
      'team.currentSession': 'Current conversation',
      'team.main': 'Main conversation',
      'team.empty': 'No subagents in this conversation yet.',
      'team.emptyBranch': 'No subagents',
      'team.expand': 'Expand',
      'team.collapse': 'Collapse',
      'team.openSession': 'Open this conversation',
      'team.thinkingTime': 'Thinking time',
      'team.tokens': 'Token usage',
      'team.startedAt': 'Started at',
      'team.error': 'Could not read the agent team',
      'team.retry': 'Retry',
      'team.loading': 'Loading…',
      'team.truncated': 'Only the first {count} nodes are shown.',
      'team.close': 'Close',
      'team.refresh': 'Refresh',
      'team.diagnostic': 'Catalog error: {reason}',
      'team.timeout': 'Read timed out; showing none.',
      'error.missing-session': 'Could not resolve the current session id.',
      'error.team-unavailable': 'The agent team is unavailable right now.',
      'panel.sortHint': 'Drag to arrange',
      'panel.sortSlot': 'Drop here',
      'panel.copied': 'Copied',
      'panel.refresh': 'Refresh',
      'panel.loading': 'Loading…',
      'panel.loadingHint': 'The panel is reading subagents, skills and workflows from the Host; model providers and conversations load in the background.',
      'panel.error': 'Could not load',
      'panel.errorHint': 'Check that the plugin is enabled, then retry.',
      'panel.retry': 'Retry',
      'panel.count': '{n}',
      'panel.empty.agents': 'No subagents yet.',
      'panel.empty.agentsHint': 'Create one: pick its model, skills and tools, then delegate to it by name.',
      'panel.empty.skills': 'No skills yet.',
      'panel.empty.skillsHint': 'A skill is a SKILL.md instruction bundle a subagent reads before it works.',
      'panel.host': 'Host store',
      'panel.globalRoot': 'Global skills',
      'panel.id': 'ID',
      'panel.path': 'Path',
      'panel.noSkills': 'No skills',
      'panel.allTools': 'All tools',
      'panel.toolCount': '{n} tools',
      'panel.usedBy': 'Used by {n} subagents',
      'panel.missingSkill': 'Missing skill',
      'panel.live': 'live',
      'panel.sessionCount': '{n} conversations',
      'lists.modelLoading': 'Loading model providers…',
      'lists.sessionLoading': 'Loading conversations…',
      'lists.failed': 'Lists failed to load; use Refresh to retry.',

      'agent.new': 'New subagent',
      'agent.edit': 'Edit subagent',
      'agent.field.name': 'Name',
      'agent.field.nameHint': 'Used to call it, must be unique',
      'agent.field.namePlaceholder': 'code-reviewer',
      'agent.field.displayName': 'Display name',
      'agent.field.displayNameHint': 'Optional',
      'agent.field.displayNamePlaceholder': 'Code review',
      'agent.field.description': 'Description',
      'agent.field.descriptionHint': 'Helps the model decide when to delegate',
      'agent.field.descriptionPlaceholder': 'Reviews changes for regressions',
      'agent.field.mode': 'Launch mode',
      'agent.field.modeHint': 'What context the child receives',
      'agent.field.maxDepth': 'Max delegation depth',
      'agent.field.maxDepthHint': 'The root session is depth 0; 0 means this subagent cannot be spawned. To stop it delegating further, use its tool allowlist: a restricted list never includes delegate_agent implicitly.',
      'agent.field.provider': 'Provider',
      'agent.field.model': 'Model',
      'agent.field.modelHint': 'Inherit follows this session',
      'agent.field.effort': 'Reasoning effort',
      'agent.field.effortHint': 'Balance cost against quality',
      'agent.field.effortInherit': 'Model default',
      'agent.field.effortLoading': 'Reading…',
      'agent.field.effortUnavailable': 'This model has no selectable effort; it runs on its default.',
      'agent.field.tools': 'Tool allowlist',
      'agent.field.toolsHint': 'The child only sees the checked tools; check delegate_agent to let it spawn more subagents',
      'agent.field.toolsAll': 'All tools (recommended)',
      'agent.field.toolsFilter': 'Filter tools…',
      'agent.field.toolsEmpty': 'No matching tool',
      'agent.field.skills': 'Skills',
      'agent.field.skillsHint': 'Skill bodies are injected before the child works',
      'agent.field.skillsEmpty': 'No skills yet. Create one on the right.',
      'agent.field.skillsMissing': 'This skill no longer exists; its name is kept but no body is injected.',
      'agent.field.systemPrompt': 'Extra instructions',
      'agent.field.systemPromptHint': 'Optional working habits for this subagent',
      'agent.field.systemPromptPlaceholder': 'Read the diff first, then run tests, then conclude…',
      'agent.mode.spawn': 'spawn · fresh',
      'agent.mode.spawnHint': 'Empty context; the task must stand alone. Cheapest.',
      'agent.mode.fork': 'fork · inherit',
      'agent.mode.forkHint': 'Seeded with this conversation’s finished turns.',
      'agent.model.inherit': 'Inherit current session',
      'agent.advanced': 'Advanced',

      'skill.new': 'New skill',
      'skill.edit': 'Edit skill',
      'skill.field.name': 'Skill name',
      'skill.field.nameHint': 'Same as its directory; lowercase and dashes',
      'skill.field.namePlaceholder': 'code-review',
      'skill.field.description': 'Description',
      'skill.field.descriptionHint': 'How the model decides to trigger it',
      'skill.field.descriptionPlaceholder': 'Review a change against a checklist',
      'skill.field.whenToUse': 'When to use',
      'skill.field.whenToUseHint': 'Optional trigger detail',
      'skill.field.whenToUsePlaceholder': 'When the user asks for a review',
      'skill.field.scope': 'Location',
      'skill.field.scope.global': 'Global skill',
      'skill.field.scope.globalHint': 'Available in every workspace',
      'skill.field.scope.project': 'Project skill',
      'skill.field.scope.projectHint': 'Only where you select',
      'skill.field.workspaces': 'Workspaces & conversations',
      'skill.field.workspacesHint': 'A project skill needs at least one workspace',
      'skill.field.workspacesEmpty': 'No workspace in the sidebar yet.',
      'skill.field.content': 'Instructions',
      'skill.field.contentHint': 'The body the model follows',
      'skill.field.contentSize': '{n} / 49152 bytes',
      'skill.field.contentPlaceholder': '## Steps\n1. Read the diff\n2. Look for regressions\n3. List must-fix items',
      'skill.workspace.nextNew': 'Also in the next new conversation (recommended)',
      'skill.workspace.nextNewHint': 'Writes into that workspace’s .dsh/skills.',
      'skill.workspace.sessions': 'Only in selected conversations',
      'skill.workspace.sessionsHint': 'Injected only into the checked conversations.',
      'skill.workspace.sessionsPick': 'Check at least one conversation',
      'skill.workspace.sessionsAll': 'Select all',
      'skill.workspace.sessionsNone': 'No conversation in this workspace yet',
      'skill.workspace.target': 'Writes to',
      'skill.workspace.managed': 'Managed store (only the selected conversations)',
      'skill.scope.globalBadge': 'global',
      'skill.scope.projectBadge': 'project',
      'skill.scope.workflowBadge': 'workflow',
      'skill.source.managed': 'managed',
      'skill.source.filesystem': 'file',
      'skill.source.workflow': 'independent copy',
      'skill.field.scope.workflow': 'Current workflow',
      'skill.field.scope.workflowHint': 'Belongs only to the current workflow; copying to another workflow creates an independent SKILL.md copy and never writes global/project folders.',
      'skill.workflow.managed': 'current workflow skill folder',
      'skill.workflow.targetHint': 'Written to this workflow\'s skill folder and available only here',

      'workflow.title': 'Workflows',
      'workflow.hint': 'Switching changes the subagents and skills available in conversations to this workflow',
      'workflow.new': 'New workflow',
      'workflow.edit': 'Edit workflow',
      'workflow.delete': 'Delete workflow',
      'workflow.active': 'Current',
      'workflow.agents': '{n} subagents',
      'workflow.skills': '{n} skills',
      'workflow.name': 'Workflow name',
      'workflow.namePlaceholder': 'e.g. Video production, Backend',
      'workflow.description': 'Description',
      'workflow.descriptionPlaceholder': 'Optional: what this workflow is for',
      'workflow.ciGate': 'CI gate',
      'workflow.ciGatePlaceholder': 'One command or rule per line, e.g.:\nnpm run typecheck\nnpm test\nnpm run build',
      'workflow.ciGateHint': 'Shared by every session in this workflow; each item must be satisfied with command and exit code before claiming completion',
      'workflow.ciBadge': 'CI gate',
      'workflow.newTitle': 'New workflow',
      'workflow.editTitle': 'Edit workflow',
      'workflow.deleteTitle': 'Delete workflow',
      'workflow.deleteConfirm': 'Delete workflow "{name}"? Its subagents and independent skill copies are removed with it; other workflows are untouched.',
      'workflow.deleteConfirmLabel': 'Delete workflow',
      'workflow.copyTitle': 'Copy to another workflow',
      'workflow.copyAgent': 'Copy subagent "{name}"',
      'workflow.copySkill': 'Copy skill "{name}"',
      'workflow.copyTarget': 'Choose a target workflow',
      'workflow.copyHintAgent': 'Copies an independent definition; referenced skills are not copied, and missing skills show a warning on the card.',
      'workflow.copyHintSkill': 'Creates an independent SKILL.md copy in the target workflow; name clashes get -2, -3.',
      'workflow.copyEmpty': 'No other workflow yet. Create one first, then copy.',
      'workflow.copied': 'Copied "{name}" to "{target}"',
      'workflow.saved': 'Workflow saved',
      'workflow.deleted': 'Workflow deleted',
      'workflow.copyFailed': 'Copy failed',
      'workflow.errorName': 'Workflow name is required.',
      'workflow.errorDuplicate': 'A workflow with that name already exists.',
      'workflow.errorLast': 'Keep at least one workflow.',
      'workflow.errorDefault': 'The default workflow cannot be deleted.',
      'workflow.errorNotFound': 'Workflow not found; refresh and retry.',
      'workflow.errorCopySame': 'Cannot copy into the source workflow.',

      'action.new': 'New',
      'action.save': 'Save',
      'action.saving': 'Saving…',
      'action.cancel': 'Cancel',
      'action.edit': 'Edit',
      'action.delete': 'Delete',
      'action.copy': 'Copy to another workflow',
      'action.confirm': 'Confirm delete',
      'action.expand': 'Expand',
      'action.collapse': 'Collapse',
      'action.selectAll': 'Select all',
      'action.clearAll': 'Clear',

      'error.agent-name-required': 'The name cannot be empty.',
      'error.agent-name-too-long': 'The name is limited to 48 characters.',
      'error.agent-name-invalid': 'The name cannot contain slashes.',
      'error.agent-name-taken': 'Another subagent already uses this name.',
      'error.invalid-skill-name': 'Use lowercase letters, digits and dashes only.',
      'error.description-required': 'A description is required; the model triggers on it.',
      'error.workspace-required': 'Pick at least one workspace.',
      'error.model-provider-required': 'A model needs its provider.',
      'error.forbidden': 'The request was blocked by the security fence.',
      'error.invalid-json': 'The request was malformed.',
      'error.request-failed': 'The operation failed; try again.',
      'error.offline': 'The Host did not respond.',
      'error.session-required': 'Pick at least one conversation, or switch to the next new conversation.',
      'error.duplicate-skill': 'A skill with that name already exists.',
      'error.skill-too-large': 'The body exceeds 48 KiB; the model would stop reading it. Trim it.',
      'error.description-too-long': 'The description is too long (4000 bytes max).',
      'error.when-to-use-too-long': 'When to use is too long (4000 bytes max).',
      'error.workspace-unknown': 'That workspace is no longer registered; refresh and pick again.',
      'error.invalid-delete-target': 'The delete target is not a skill file.',
      'error.invalid-arrangement': 'The arrangement payload was rejected; refresh and retry.',
      'error.arrange-failed': 'Could not save the new arrangement.',
      'error.workflow-name-required': 'Workflow name is required.',
      'error.workflow-name-taken': 'A workflow with that name already exists.',
      'error.workflow-not-found': 'Workflow not found; refresh and retry.',
      'error.workflow-required': 'Choose a workflow.',
      'error.workflow-ci-invalid': 'CI gate must be text.',
      'error.workflow-ci-too-long': 'CI gate is too long (limit 8000 characters).',
      'error.default-workflow-immutable': 'The default workflow cannot be deleted.',
      'error.last-workflow': 'Keep at least one workflow.',
      'error.copy-same-workflow': 'Cannot copy into the same workflow.',
      'error.copy-kind-required': 'Unknown copy kind.',
      'error.agent-not-found': 'The source workflow has no such subagent.',
      'error.skill-not-found': 'The source workflow has no such skill.',
      'toast.savedAgent': 'Subagent saved',
      'toast.deletedAgent': 'Subagent deleted',
      'toast.savedSkill': 'Skill saved',
      'toast.deletedSkill': 'Skill deleted',
    }

    function makeTranslator(locale) {
      return function t(key, vars) {
        let text
        try {
          if (locale !== undefined && typeof locale.translate === 'function') text = locale.translate(key)
        } catch {
          text = undefined
        }
        if (typeof text !== 'string' || text === '' || text === key) {
          const dict = currentLocaleIsZh ? ZH : EN
          text = dict[key] ?? ZH[key] ?? EN[key] ?? key
        }
        if (vars && typeof vars === 'object') {
          return String(text).replace(/\{(\w+)\}/g, (match, name) =>
            Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
          )
        }
        return String(text)
      }
    }

    let currentLocaleIsZh = true
    let translate = makeTranslator(undefined)
    const t = (key, vars) => translate(key, vars)

    function detectZh() {
      try {
        return (navigator.language || '').toLowerCase().startsWith('zh')
      } catch {
        return true
      }
    }
    currentLocaleIsZh = detectZh()

    /* ------------------------------------------------------------- helpers */

    function classNames() {
      return Array.prototype.filter.call(arguments, Boolean).join(' ')
    }

    function formatCount(template, count) {
      return String(template).replace('{n}', String(count))
    }

    function samePath(a, b) {
      if (typeof a !== 'string' || typeof b !== 'string') return false
      return a.toLowerCase() === b.toLowerCase()
    }

    function shortPath(value, max) {
      if (typeof value !== 'string' || value === '') return ''
      const limit = typeof max === 'number' ? max : 48
      if (value.length <= limit) return value
      return '…' + value.slice(value.length - limit + 1)
    }

    function shortId(value) {
      const text = String(value ?? '')
      return text.length <= 10 ? text : text.slice(0, 8)
    }

    function teamTokenTotal(summary) {
      const usage = summary?.projectionValues?.tokenUsage
      if (usage === undefined || usage === null) return undefined
      const total =
        usage.uncachedInputTokens + usage.outputTokens + usage.cacheReadTokens + usage.cacheWriteTokens
      return Number.isFinite(total) ? total : undefined
    }

    function teamActivityDuration(summary, activity, now) {
      const timing = summary?.projectionValues?.subagentTiming
      if (timing === undefined || timing === null) return undefined
      if (timing.active === undefined) return timing.settledMs
      const end = activity === 'running' ? now : timing.active.through
      return timing.settledMs + Math.max(0, end - timing.active.since)
    }

    /**
     * The shipped catalog derives activity from the client Session controller,
     * not from a catalog snapshot. Copy that live source so a finished child
     * stops looking "running" immediately instead of at the next panel poll.
     */
    function teamNodeRunning(sessionStatuses, sessionSummaries, id) {
      const status =
        typeof sessionStatuses?.get === 'function'
          ? sessionStatuses.get(id)
          : sessionStatuses?.[id]
      return (status?.running ?? sessionSummaries?.[id]?.running) === true
    }

    function teamNodeDone(summary) {
      return summary?.projectionValues?.subagentTiming?.lastTurnCompleted === true
    }

    function formatTeamTokens(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
      if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B tok`
      if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M tok`
      if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K tok`
      return `${Math.round(value)} tok`
    }

    function formatTeamDuration(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms)) return '—'
      const totalSeconds = Math.floor(Math.max(0, ms) / 1000)
      if (totalSeconds < 60) {
        return currentLocaleIsZh ? `${totalSeconds}秒` : `${totalSeconds}s`
      }
      const minutes = Math.floor(totalSeconds / 60)
      const seconds = totalSeconds % 60
      if (minutes < 60) {
        return currentLocaleIsZh
          ? `${minutes}分${String(seconds).padStart(2, '0')}秒`
          : `${minutes}m ${String(seconds).padStart(2, '0')}s`
      }
      const hours = Math.floor(minutes / 60)
      const restMinutes = minutes % 60
      return currentLocaleIsZh ? `${hours}小时${restMinutes}分` : `${hours}h ${restMinutes}m`
    }

    function formatTeamStartedAt(value) {
      if (typeof value !== 'number' || !Number.isFinite(value)) return '—'
      const started = new Date(value)
      const age = Date.now() - value
      const pad = (n) => String(n).padStart(2, '0')
      if (age < 24 * 60 * 60 * 1000) {
        // Manual HH:MM: `hour12:false` can yield 24:00 at midnight in some
        // engines, which is not the requested clock time.
        return `${pad(started.getHours())}:${pad(started.getMinutes())}`
      }
      const monthDay = `${pad(started.getMonth() + 1)}-${pad(started.getDate())}`
      if (age < 365 * 24 * 60 * 60 * 1000) return monthDay
      return `${started.getFullYear()}-${monthDay}`
    }

    function byteLength(value) {
      const text = String(value ?? '')
      try {
        return new TextEncoder().encode(text).length
      } catch {
        return text.length
      }
    }

    function describeError(error) {
      const raw = error instanceof Error ? error.message : String(error ?? '')
      const key = `error.${raw}`
      const text = t(key)
      if (text !== key) return text
      if (/^Failed to fetch|NetworkError|Load failed/i.test(raw)) return t('error.offline')
      return raw === '' ? t('error.request-failed') : raw
    }

    async function getJson(url, options = {}) {
      const response = await fetch(url, {
        headers: { accept: 'application/json' },
        ...(options && options.signal !== undefined ? { signal: options.signal } : {}),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload?.error || `http-${response.status}`)
      return payload
    }

    async function postJson(url, body) {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify(body ?? {}),
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload?.error || `http-${response.status}`)
      return payload
    }

    /* ----------------------------------------------------------------- icon */

    function icon(name, size) {
      const edge = typeof size === 'number' ? size : 14
      const common = {
        width: edge,
        height: edge,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.8,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }
      const paths = {
        plus: [h('path', { key: 'a', d: 'M12 5v14M5 12h14' })],
        refresh: [
          h('path', { key: 'a', d: 'M20 12a8 8 0 1 1-2.6-5.9' }),
          h('path', { key: 'b', d: 'M20 4v5h-5' }),
        ],
        edit: [
          h('path', { key: 'a', d: 'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3Z' }),
          h('path', { key: 'b', d: 'M13.5 7.5l3 3' }),
        ],
        trash: [
          h('path', { key: 'a', d: 'M4 7h16' }),
          h('path', { key: 'b', d: 'M9 7V5h6v2' }),
          h('path', { key: 'c', d: 'M6.5 7l.8 12h9.4l.8-12' }),
        ],
        close: [h('path', { key: 'a', d: 'M6 6l12 12M18 6L6 18' })],
        chevron: [h('path', { key: 'a', d: 'M9 6l6 6-6 6' })],
        check: [h('path', { key: 'a', d: 'M5 12.5l4.5 4.5L19 7' })],
        copy: [
          h('rect', { key: 'a', x: '9', y: '9', width: '11', height: '11', rx: '2' }),
          h('path', { key: 'b', d: 'M15 5.5A1.5 1.5 0 0 0 13.5 4h-8A1.5 1.5 0 0 0 4 5.5v8A1.5 1.5 0 0 0 5.5 15' }),
        ],
        bot: [
          h('rect', { key: 'a', x: '4', y: '8', width: '16', height: '11', rx: '3' }),
          h('path', { key: 'b', d: 'M12 4v4' }),
          h('circle', { key: 'c', cx: '9', cy: '13', r: '1' }),
          h('circle', { key: 'd', cx: '15', cy: '13', r: '1' }),
        ],
        book: [
          h('path', { key: 'a', d: 'M5 5.5A1.5 1.5 0 0 1 6.5 4H19v16H6.5A1.5 1.5 0 0 0 5 21.5Z' }),
          h('path', { key: 'b', d: 'M8 8h7M8 12h7' }),
        ],
        dot: [h('circle', { key: 'a', cx: '12', cy: '12', r: '4', fill: 'currentColor', stroke: 'none' })],
        sortDots: [
          h('circle', { key: 'a', cx: '9', cy: '7', r: '1.2', fill: 'currentColor', stroke: 'none' }),
          h('circle', { key: 'b', cx: '15', cy: '7', r: '1.2', fill: 'currentColor', stroke: 'none' }),
          h('circle', { key: 'c', cx: '9', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' }),
          h('circle', { key: 'd', cx: '15', cy: '12', r: '1.2', fill: 'currentColor', stroke: 'none' }),
          h('circle', { key: 'e', cx: '9', cy: '17', r: '1.2', fill: 'currentColor', stroke: 'none' }),
          h('circle', { key: 'f', cx: '15', cy: '17', r: '1.2', fill: 'currentColor', stroke: 'none' }),
        ],
        teamTree: [
          h('circle', { key: 'a', cx: '12', cy: '5', r: '2' }),
          h('circle', { key: 'b', cx: '6', cy: '19', r: '2' }),
          h('circle', { key: 'c', cx: '18', cy: '19', r: '2' }),
          h('path', { key: 'd', d: 'M12 7v4M6 17v-3h12v3' }),
        ],
      }
      return h('svg', common, paths[name] ?? paths.dot)
    }

    function PanelIcon(props) {
      const size = typeof props?.size === 'number' ? props.size : 18
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
          style: { opacity: props?.active === false ? 0.82 : 1 },
        },
        h('rect', { key: 'l', x: '2.6', y: '7.5', width: '7.2', height: '9', rx: '2.2' }),
        h('path', { key: 'c', d: 'M9.8 12h4.4' }),
        h('path', { key: 'r', d: 'M14.2 6.4h5.2A2.2 2.2 0 0 1 21.6 8.6v6.8a2.2 2.2 0 0 1-2.2 2.2h-5.2z' }),
        h('path', { key: 'b1', d: 'M16.4 10.2h3.2M16.4 13.2h3.2' }),
      )
    }

    /* -------------------------------------------------------------- controls */

    function Button(props) {
      const { tone, iconName, label, onClick, disabled, title, wide } = props
      return h(
        'button',
        {
          type: 'button',
          className: classNames('asa-btn', wide ? 'asa-btn-wide' : ''),
          'data-tone': tone,
          title: title ?? label,
          'aria-label': title ?? label,
          disabled: disabled === true,
          onClick,
        },
        iconName ? icon(iconName, 13) : null,
        label ? h('span', null, label) : null,
      )
    }

    function IconButton(props) {
      const { iconName, label, onClick, tone, disabled } = props
      return h(
        'button',
        {
          type: 'button',
          className: 'asa-icon-btn',
          'data-tone': tone,
          title: label,
          'aria-label': label,
          disabled: disabled === true,
          onClick,
        },
        icon(iconName, 13),
      )
    }

    function Badge(props) {
      return h(
        'span',
        { className: 'asa-badge', 'data-tone': props.tone, title: props.title },
        props.iconName ? icon(props.iconName, 11) : null,
        props.children,
      )
    }

    function Field(props) {
      return h(
        'div',
        { className: classNames('asa-field', props.className) },
        h(
          'div',
          { className: 'asa-field-head' },
          h(
            'span',
            { className: 'asa-field-label' },
            props.label,
            props.required ? h('span', { className: 'asa-req', 'aria-hidden': 'true' }, ' *') : null,
          ),
          props.hint ? h('span', { className: 'asa-field-hint' }, props.hint) : null,
        ),
        props.children,
      )
    }

    function TextInput(props) {
      const { value, onChange, placeholder, mono, disabled, id, onKeyDown } = props
      return h('input', {
        id,
        type: 'text',
        className: classNames('asa-input', mono ? 'asa-mono' : ''),
        value: value ?? '',
        placeholder,
        disabled: disabled === true,
        spellCheck: false,
        autoComplete: 'off',
        onKeyDown,
        onChange: (event) => onChange(event.target.value),
      })
    }

    function NumberInput(props) {
      const { value, onChange, min, max, id } = props
      return h('input', {
        id,
        type: 'number',
        className: 'asa-input asa-input-num',
        value: value ?? 0,
        min,
        max,
        onChange: (event) => {
          const next = Number(event.target.value)
          onChange(Number.isFinite(next) ? next : 0)
        },
      })
    }

    function TextArea(props) {
      const { value, onChange, placeholder, rows, mono, id } = props
      return h('textarea', {
        id,
        className: classNames('asa-input asa-textarea', mono ? 'asa-mono' : ''),
        value: value ?? '',
        placeholder,
        rows: rows ?? 4,
        spellCheck: false,
        onChange: (event) => onChange(event.target.value),
      })
    }

    function Select(props) {
      const { value, onChange, options, disabled, id } = props
      return h(
        'select',
        {
          id,
          className: 'asa-input asa-select',
          value: value ?? '',
          disabled: disabled === true,
          onChange: (event) => onChange(event.target.value),
        },
        (options || []).map((option) =>
          h('option', { key: option.value, value: option.value }, option.label),
        ),
      )
    }

    function Check(props) {
      const { checked, onChange, label, detail, disabled } = props
      return h(
        'label',
        { className: classNames('asa-check', disabled ? 'asa-check-disabled' : '') },
        h('input', {
          type: 'checkbox',
          checked: checked === true,
          disabled: disabled === true,
          onChange: (event) => onChange(event.target.checked),
        }),
        h(
          'span',
          { className: 'asa-check-body' },
          h('span', { className: 'asa-check-label' }, label),
          detail ? h('span', { className: 'asa-check-detail' }, detail) : null,
        ),
      )
    }

    function Segmented(props) {
      return h(
        'div',
        { className: 'asa-seg', role: 'radiogroup', 'aria-label': props.label },
        (props.options || []).map((option) =>
          h(
            'button',
            {
              key: option.value,
              type: 'button',
              role: 'radio',
              'aria-checked': props.value === option.value,
              className: 'asa-seg-btn',
              'data-active': props.value === option.value ? 'true' : 'false',
              onClick: () => props.onChange(option.value),
            },
            h('span', { className: 'asa-seg-title' }, option.label),
            option.hint ? h('span', { className: 'asa-seg-hint' }, option.hint) : null,
          ),
        ),
      )
    }

    function ChipList(props) {
      const { items, empty, tone } = props
      if (!items || items.length === 0) {
        return empty ? h('span', { className: 'asa-dim' }, empty) : null
      }
      return h(
        'div',
        { className: 'asa-chips' },
        items.map((item) =>
          h(
            'span',
            {
              key: item.key ?? item.label,
              className: 'asa-chip',
              'data-tone': item.tone ?? tone,
              title: item.title,
            },
            item.label,
          ),
        ),
      )
    }

    function Spinner() {
      return h('span', { className: 'asa-spinner', 'aria-hidden': 'true' })
    }

    /* -------------------------------------------------------------- host data */

    function useHostState() {
      const [state, setState] = useState({
        status: 'loading',
        data: null,
        error: null,
        listsStatus: 'idle',
        listsError: null,
      })
      const coreAbortRef = useRef(null)
      const listsAbortRef = useRef(null)
      const listsStatusRef = useRef('idle')
      const listsPayloadRef = useRef(null)

      const loadLists = useCallback(async (options = {}) => {
        const fresh = options && options.fresh === true
        try {
          listsAbortRef.current?.abort()
        } catch {
          /* ignore */
        }
        const controller = typeof AbortController === 'function' ? new AbortController() : null
        listsAbortRef.current = controller
        listsStatusRef.current = 'loading'
        setState((previous) => ({ ...previous, listsStatus: 'loading', listsError: null }))
        try {
          const response = await fetch(fresh ? `${API_STATE_LISTS}&fresh=1` : API_STATE_LISTS, {
            headers: { accept: 'application/json' },
            signal: controller ? controller.signal : undefined,
          })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok) throw new Error(payload?.error || `http-${response.status}`)
          if (listsAbortRef.current !== controller) return
          const lists = {
            models: Array.isArray(payload?.models) ? payload.models : [],
            sessions: Array.isArray(payload?.sessions) ? payload.sessions : [],
          }
          listsPayloadRef.current = lists
          listsStatusRef.current = 'ready'
          setState((previous) => ({
            ...previous,
            listsStatus: 'ready',
            listsError: null,
            data: previous.data === null ? previous.data : { ...previous.data, ...lists },
          }))
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError') return
          if (listsAbortRef.current !== controller) return
          listsStatusRef.current = 'error'
          setState((previous) => ({ ...previous, listsStatus: 'error', listsError: error }))
        }
      }, [])

      const load = useCallback(async (options = {}) => {
        const fresh = options && options.fresh === true
        try {
          coreAbortRef.current?.abort()
        } catch {
          /* ignore */
        }
        const controller = typeof AbortController === 'function' ? new AbortController() : null
        coreAbortRef.current = controller
        setState((previous) => ({
          ...previous,
          status: previous.data ? 'refreshing' : 'loading',
          error: null,
        }))
        // The slow half (model catalogs, session titles) rides its own request.
        // Workflow switches reload without `fresh`, so they neither wait for
        // nor restart a lists read that is already done or in flight.
        if (fresh || listsStatusRef.current === 'idle') void loadLists({ fresh })
        try {
          const response = await fetch(fresh ? `${API_STATE_CORE}&fresh=1` : API_STATE_CORE, {
            headers: { accept: 'application/json' },
            signal: controller ? controller.signal : undefined,
          })
          const payload = await response.json().catch(() => ({}))
          if (!response.ok) throw new Error(payload?.error || `http-${response.status}`)
          if (coreAbortRef.current !== controller) return
          setState((previous) => ({
            ...previous,
            status: 'ready',
            error: null,
            data: {
              ...(previous.data || {}),
              ...payload,
              ...(listsPayloadRef.current || {}),
            },
          }))
        } catch (error) {
          if (error instanceof Error && error.name === 'AbortError') return
          if (coreAbortRef.current !== controller) return
          setState((previous) => ({ ...previous, status: 'error', data: previous.data, error }))
        }
      }, [loadLists])

      useEffect(() => {
        load()
        return () => {
          try {
            coreAbortRef.current?.abort()
          } catch {
            /* ignore */
          }
          try {
            listsAbortRef.current?.abort()
          } catch {
            /* ignore */
          }
          // A StrictMode remount (or leaving and re-entering the page) must be
          // able to start the lists read again; a completed payload stays.
          if (listsStatusRef.current !== 'ready') listsStatusRef.current = 'idle'
          coreAbortRef.current = null
          listsAbortRef.current = null
        }
      }, [load])

      /**
       * Apply an authoritative slice (a reorder or write response) without
       * re-reading the state.
       */
      const patch = useCallback((updater) => {
        setState((previous) => {
          if (!previous.data) return previous
          let next
          try {
            next = updater(previous.data)
          } catch {
            return previous
          }
          if (!next || next === previous.data) return previous
          return { ...previous, data: next }
        })
      }, [])

      const ensureLists = useCallback(() => {
        const status = listsStatusRef.current
        if (status === 'ready' || status === 'loading') return
        void loadLists()
      }, [loadLists])

      return { ...state, reload: load, patch, ensureLists, reloadLists: loadLists }
    }

    function useModelEfforts(provider, model) {
      const [result, setResult] = useState({ status: 'idle', efforts: [] })
      useEffect(() => {
        if (provider === '' || model === '') {
          setResult({ status: 'idle', efforts: [] })
          return undefined
        }
        let cancelled = false
        setResult({ status: 'loading', efforts: [] })
        getJson(`${API_MODEL}?provider=${encodeURIComponent(provider)}&model=${encodeURIComponent(model)}`)
          .then((payload) => {
            if (cancelled) return
            setResult({
              status: 'ready',
              efforts: Array.isArray(payload.efforts) ? payload.efforts : [],
              defaultEffort: payload.defaultEffort,
              contextWindow: payload.contextWindow,
              error: payload.error,
            })
          })
          .catch((error) => {
            if (cancelled) return
            setResult({ status: 'error', efforts: [], error })
          })
        return () => {
          cancelled = true
        }
      }, [provider, model])
      return result
    }

    /* ----------------------------------------------------------- team tree */

    function AgentTeamButton(props) {
      const sessionId = typeof props?.sessionId === 'string' ? props.sessionId : ''
      const sessionSummaries = props.useSessions((state) => state.byId)
      const sessionStatuses = props.useSessionStatus((value) => value)
      const [open, setOpen] = useState(false)
      const [status, setStatus] = useState('idle')
      const [data, setData] = useState(null)
      const [error, setError] = useState(null)
      const [anchor, setAnchor] = useState(null)
      const [branches, setBranches] = useState({})
      const [expanded, setExpanded] = useState({})
      const [branchLoading, setBranchLoading] = useState({})
      const [branchErrors, setBranchErrors] = useState({})
      const [now, setNow] = useState(() => Date.now())
      const buttonRef = useRef(null)
      const dialogRef = useRef(null)
      const abortRef = useRef(null)
      const branchAbortRef = useRef(new Map())
      const branchPromisesRef = useRef(new Map())
      const revealPathRef = useRef(null)
      const revealedCurrentRef = useRef('')
      const hasDataRef = useRef(false)
      const inflightRef = useRef(false)
      const pausedRef = useRef(false)
      const mountedRef = useRef(true)

      // Same cadence as the shipped subagent catalog: a one-second tick while
      // any loaded child is running, so the active-turn duration advances
      // smoothly instead of jumping whenever the five-second tree poll lands.
      const liveRunning = useMemo(() => {
        for (const list of Object.values(branches)) {
          if (!Array.isArray(list)) continue
          for (const node of list) {
            if (!node || typeof node.id !== 'string') continue
            if (teamNodeRunning(sessionStatuses, sessionSummaries, node.id)) return true
          }
        }
        return false
      }, [branches, sessionStatuses, sessionSummaries])

      useEffect(() => {
        if (!open || !liveRunning) return undefined
        setNow(Date.now())
        const timer = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(timer)
      }, [open, liveRunning])

      useEffect(() => {
        mountedRef.current = true
        return () => {
          mountedRef.current = false
          try {
            abortRef.current?.abort()
          } catch {
            /* ignore */
          }
        }
      }, [])

      // A native modal dialog lives in the browser's top layer, so the panel
      // escapes the header's clipping without a portal package.
      useEffect(() => {
        const node = dialogRef.current
        if (!node) return
        if (open) {
          if (!node.open) {
            try {
              node.showModal()
            } catch {
              node.setAttribute('open', '')
            }
          }
        } else if (node.open) {
          try {
            node.close()
          } catch {
            node.removeAttribute('open')
          }
        }
      }, [open])

      const measure = useCallback(() => {
        const node = buttonRef.current
        if (!node || typeof window === 'undefined') return
        const rect = node.getBoundingClientRect()
        const width = Math.max(280, Math.min(420, window.innerWidth - 24))
        setAnchor({
          top: Math.max(8, Math.min(rect.bottom + 6, window.innerHeight - 220)),
          right: Math.max(12, window.innerWidth - rect.right),
          width,
          maxHeight: Math.max(180, Math.min(window.innerHeight * 0.62, window.innerHeight - rect.bottom - 24)),
        })
      }, [])

      // Reopen once for the Session a member click navigated to. When the
      // header remounts, this button is the fresh one; when it survives the
      // switch, `open` is already true and this only re-measures.
      useEffect(() => {
        if (!consumeTeamReopen(sessionId)) return
        measure()
        setOpen(true)
      }, [measure, sessionId])

      const load = useCallback(async () => {
        if (sessionId === '') {
          setStatus('error')
          setError(new Error('missing-session'))
          return
        }
        // A slow read must be allowed to finish. The previous version aborted
        // the in-flight request on every three-second poll, so a tree that took
        // longer than the interval never produced a result and the panel spun
        // forever.
        if (inflightRef.current) return
        inflightRef.current = true
        const controller = new AbortController()
        abortRef.current = controller
        let timedOut = false
        const timeoutId = window.setTimeout(() => {
          timedOut = true
          try {
            controller.abort()
          } catch {
            /* ignore */
          }
        }, 5000)
        setStatus((previous) =>
          previous === 'ready' || previous === 'refreshing' || previous === 'timeout'
            ? 'refreshing'
            : 'loading',
        )
        setError(null)
        try {
          const payload = await getJson(
            `${API_TEAM}?sessionId=${encodeURIComponent(sessionId)}`,
            { signal: controller.signal },
          )
          if (!mountedRef.current) return
          pausedRef.current = false
          const nextNodes = Array.isArray(payload?.nodes) ? payload.nodes : []
          const nextRoot = typeof payload?.rootId === 'string' ? payload.rootId : sessionId
          setData(payload)
          if (!hasDataRef.current) {
            hasDataRef.current = true
            setBranches({ [nextRoot]: nextNodes })
            setExpanded({ [nextRoot]: true })
            setBranchErrors({})
            setBranchLoading({})
          } else {
            // A poll refreshes only the root level. Branches that are already
            // expanded stay as the user left them instead of re-reading every
            // cold descendant catalog every five seconds.
            setBranches((previous) => ({ ...previous, [nextRoot]: nextNodes }))
          }
          setStatus('ready')
          const trail = Array.isArray(payload?.trail) ? payload.trail : []
          const nextCurrent = typeof payload?.currentId === 'string' ? payload.currentId : sessionId
          if (trail.length > 0 && revealedCurrentRef.current !== nextCurrent) {
            revealedCurrentRef.current = nextCurrent
            const reveal = revealPathRef.current
            if (typeof reveal === 'function') {
              window.setTimeout(() => {
                void reveal(trail)
              }, 0)
            }
          }
        } catch (failure) {
          if (failure?.name === 'AbortError') {
            if (!timedOut || !mountedRef.current) return
            // Do not retry a visibly stuck read forever: show "none" at once
            // and wait for an explicit refresh.
            pausedRef.current = true
            setStatus('timeout')
            setError(new Error('team-timeout'))
            return
          }
          if (!mountedRef.current) return
          setError(failure)
          setStatus('error')
        } finally {
          window.clearTimeout(timeoutId)
          inflightRef.current = false
          if (abortRef.current === controller) abortRef.current = null
        }
      }, [sessionId])

      // A refresh re-reads the root level only. `expanded` and the already
      // loaded `branches` are kept, so the subtrees the user opened stay open;
      // the root update in `load`'s polling branch replaces just the top level,
      // and a parent that disappears simply stops rendering its branch.
      // In-flight branch reads are left alone as well.
      const refreshTeam = useCallback(() => {
        pausedRef.current = false
        revealedCurrentRef.current = ''
        setBranchErrors({})
        void load()
      }, [load])

      const ensureBranch = useCallback(
        (id) => {
          if (typeof id !== 'string' || id === '') return Promise.resolve(null)
          if (Array.isArray(branches[id])) return Promise.resolve(branches[id])
          const pending = branchPromisesRef.current.get(id)
          if (pending !== undefined) return pending
          setBranchLoading((previous) => ({ ...previous, [id]: true }))
          setBranchErrors((previous) => {
            if (previous[id] === undefined) return previous
            const next = { ...previous }
            delete next[id]
            return next
          })
          const controller = new AbortController()
          branchAbortRef.current.set(id, controller)
          let timedOut = false
          const timeoutId = window.setTimeout(() => {
            timedOut = true
            try {
              controller.abort()
            } catch {
              /* ignore */
            }
          }, 8000)
          const promise = getJson(
            `${API_TEAM}?sessionId=${encodeURIComponent(sessionId)}&parentId=${encodeURIComponent(id)}`,
            { signal: controller.signal },
          )
            .then((payload) => {
              if (!mountedRef.current) return null
              const children = Array.isArray(payload?.nodes) ? payload.nodes : []
              setBranches((previous) => ({ ...previous, [id]: children }))
              return children
            })
            .catch((failure) => {
              if (failure?.name === 'AbortError') {
                if (!timedOut || !mountedRef.current) return null
                setBranchErrors((previous) => ({ ...previous, [id]: t('team.timeout') }))
                return null
              }
              if (!mountedRef.current) return null
              setBranchErrors((previous) => ({ ...previous, [id]: describeError(failure) }))
              return null
            })
            .finally(() => {
              window.clearTimeout(timeoutId)
              if (branchAbortRef.current.get(id) === controller) {
                branchAbortRef.current.delete(id)
              }
              branchPromisesRef.current.delete(id)
              if (!mountedRef.current) return
              setBranchLoading((previous) => {
                if (previous[id] !== true) return previous
                const next = { ...previous }
                delete next[id]
                return next
              })
            })
          branchPromisesRef.current.set(id, promise)
          return promise
        },
        [branches, sessionId],
      )

      const revealPath = useCallback(
        async (trail) => {
          if (!Array.isArray(trail) || trail.length <= 1) return
          for (let index = 1; index < trail.length - 1; index += 1) {
            const parent = trail[index]
            const children = await ensureBranch(parent)
            if (children === null || !mountedRef.current) return
            setExpanded((previous) => ({ ...previous, [parent]: true }))
          }
          if (!mountedRef.current) return
          window.setTimeout(() => {
            try {
              const node = dialogRef.current?.querySelector('.asa-team-row[data-current="true"]')
              node?.scrollIntoView({ block: 'center' })
            } catch {
              /* scrolling is best effort */
            }
          }, 80)
        },
        [ensureBranch],
      )
      revealPathRef.current = revealPath

      const toggleBranch = useCallback(
        (node) => {
          const id = typeof node?.id === 'string' ? node.id : ''
          if (id === '') return
          if (expanded[id] === true) {
            setExpanded((previous) => ({ ...previous, [id]: false }))
            return
          }
          if (Array.isArray(branches[id])) {
            setExpanded((previous) => ({ ...previous, [id]: true }))
            return
          }
          void ensureBranch(id).then((children) => {
            if (children === null || !mountedRef.current) return
            setExpanded((previous) => ({ ...previous, [id]: true }))
          })
        },
        [branches, ensureBranch, expanded],
      )

      useEffect(() => {
        if (!open) return undefined
        measure()
        pausedRef.current = false
        void load()
        const timer = window.setInterval(() => {
          if (!pausedRef.current) void load()
        }, 5000)
        return () => {
          window.clearInterval(timer)
          inflightRef.current = false
          try {
            abortRef.current?.abort()
          } catch {
            /* ignore */
          }
          for (const controller of branchAbortRef.current.values()) {
            try {
              controller.abort()
            } catch {
              /* ignore */
            }
          }
          branchAbortRef.current.clear()
        }
      }, [open, load, measure])

      useEffect(() => {
        if (!open) return undefined
        const onResize = () => measure()
        window.addEventListener('resize', onResize)
        window.addEventListener('scroll', onResize, true)
        return () => {
          window.removeEventListener('resize', onResize)
          window.removeEventListener('scroll', onResize, true)
        }
      }, [open, measure])

      const button = h(
        'button',
        {
          ref: buttonRef,
          type: 'button',
          className: 'asa-team-button',
          'aria-haspopup': 'dialog',
          'aria-expanded': open ? 'true' : 'false',
          title: t('team.button'),
          onClick: () => {
            if (open) {
              setOpen(false)
              return
            }
            measure()
            setOpen(true)
          },
        },
        icon('teamTree', 14),
        h('span', { className: 'asa-team-button-label' }, t('team.button')),
      )

      const openNode = useCallback(
        (node) => {
          if (typeof teamOpenSession !== 'function') return
          if (!node || typeof node.id !== 'string' || node.id === '') return
          if (node.kind === 'diagnostic' || node.mode === 'external') return
          const target =
            typeof node.parentId === 'string' && node.parentId !== '' && node.mode !== 'unknown'
              ? { parentSessionId: node.parentId, childSessionId: node.id, mode: node.mode }
              : node.id
          // `node.id` is the child Session the header will report next, so the
          // reopen hand-off stays valid for both the address and the id fallback.
          requestTeamReopen(node.id)
          const opened = teamOpenSession(target) !== false
          if (!opened && target !== node.id) teamOpenSession(node.id)
        },
        [],
      )

      const loadedNodes = []
      const seenNodes = new Set()
      for (const list of Object.values(branches)) {
        if (!Array.isArray(list)) continue
        for (const node of list) {
          if (!node || typeof node.id !== 'string' || seenNodes.has(node.id)) continue
          seenNodes.add(node.id)
          loadedNodes.push(node)
        }
      }
      const running = loadedNodes.filter(
        (node) => node.kind === 'child' && teamNodeRunning(sessionStatuses, sessionSummaries, node.id),
      ).length
      const total = loadedNodes.filter((node) => node.kind === 'child').length
      const currentId = data?.currentId ?? sessionId
      const rootId = data?.rootId ?? sessionId
      const rootLabel = data?.rootTitle || (rootId === currentId ? t('team.currentSession') : t('team.main'))
      const rootChildren = Array.isArray(branches[rootId]) ? branches[rootId] : []

      const renderNode = (node, depth) => {
        if (depth > 32) return null
        const id = typeof node?.id === 'string' ? node.id : ''
        if (id === '') return null
        const children = Array.isArray(branches[id]) ? branches[id] : null
        const loaded = children !== null
        const isOpen = expanded[id] === true && loaded
        const isLoading = branchLoading[id] === true
        const branchError = branchErrors[id]
        const isCurrent = id === currentId
        const diagnostic = node.kind === 'diagnostic'
        const expandable = !diagnostic && node.mode !== 'external'
        const label = node.label || node.name || shortId(id)
        const summary = sessionSummaries?.[id]
        const isRunning = teamNodeRunning(sessionStatuses, sessionSummaries, id)
        const completed = !isRunning && !diagnostic && node.mode !== 'external' && teamNodeDone(summary)
        const activity = isRunning ? 'running' : 'inactive'
        const durationText = formatTeamDuration(teamActivityDuration(summary, activity, now))
        const tokenText = formatTeamTokens(teamTokenTotal(summary))
        const dotClass = isRunning
          ? 'asa-team-dot-running'
          : completed
            ? 'asa-team-dot-done'
            : 'asa-team-dot-idle'
        const dotLabel = isRunning
          ? t('team.running')
          : completed
            ? t('team.done')
            : t('team.idle')
        const meta = diagnostic
          ? t('team.diagnostic', { reason: node.reason ?? '' })
          : `${tokenText} · ${durationText}`
        // Hovering a conversation shows when it started, not the metrics that
        // already sit in the visible meta text.
        const metaTitle = `${t('team.startedAt')}: ${formatTeamStartedAt(node.createdAt)}`
        return h(
          'li',
          {
            key: id,
            className: 'asa-team-node',
            'data-diagnostic': diagnostic ? 'true' : 'false',
          },
          h(
            'div',
            {
              className: 'asa-team-row',
              'data-current': isCurrent ? 'true' : 'false',
              title: metaTitle,
            },
            expandable
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'asa-team-toggle',
                    'aria-expanded': isOpen ? 'true' : 'false',
                    'aria-label': isOpen ? t('team.collapse') : t('team.expand'),
                    title: isOpen ? t('team.collapse') : t('team.expand'),
                    onClick: (event) => {
                      event.preventDefault()
                      event.stopPropagation()
                      toggleBranch(node)
                    },
                  },
                  icon('chevron', 12),
                )
              : h('span', { className: 'asa-team-toggle asa-team-toggle-empty' }),
            (() => {
              const pieces = [
                h('span', {
                  key: 'dot',
                  className: `asa-team-dot ${dotClass}`,
                  'aria-label': dotLabel,
                }),
                h('span', { key: 'name', className: 'asa-team-name' }, label),
                isCurrent
                  ? h('span', { key: 'current', className: 'asa-team-current' }, t('team.current'))
                  : null,
                h(
                  'span',
                  { key: 'meta', className: `asa-team-meta${diagnostic ? ' asa-team-warn' : ''}`, title: metaTitle },
                  meta,
                ),
                loaded && children.length > 0
                  ? h('span', { key: 'count', className: 'asa-team-count' }, String(children.length))
                  : null,
              ]
              if (diagnostic || node.mode === 'external' || typeof teamOpenSession !== 'function') {
                return h('div', { className: 'asa-team-open asa-team-open-static' }, pieces)
              }
              return h(
                'button',
                {
                  type: 'button',
                  className: 'asa-team-open',
                  title: metaTitle,
                  onClick: (event) => {
                    event.preventDefault()
                    event.stopPropagation()
                    openNode(node)
                  },
                },
                pieces,
              )
            })(),
          ),
          isLoading ? h('div', { className: 'asa-team-branch-loading' }, t('team.loading')) : null,
          branchError ? h('div', { className: 'asa-team-branch-error' }, branchError) : null,
          isOpen && children.length > 0
            ? h('ul', { className: 'asa-team-branch' }, children.map((child) => renderNode(child, depth + 1)))
            : null,
          isOpen && children.length === 0
            ? h('div', { className: 'asa-team-branch-empty' }, t('team.emptyBranch'))
            : null,
        )
      }

      const panel = h(
        'dialog',
        {
          ref: dialogRef,
          className: 'asa-team-panel asa-team-dialog',
          'aria-label': t('team.title'),
          onClick: (event) => {
            if (event.target === event.currentTarget) setOpen(false)
          },
          onCancel: (event) => {
            event.preventDefault()
            setOpen(false)
          },
          style: anchor
            ? {
                top: `${anchor.top}px`,
                right: `${anchor.right}px`,
                width: `${anchor.width}px`,
                maxHeight: `${anchor.maxHeight}px`,
              }
            : { top: '64px', right: '16px', width: '380px', maxHeight: '60vh' },
        },
        h(
          'div',
          { className: 'asa-team-head' },
          h('span', { className: 'asa-team-head-icon' }, icon('teamTree', 14)),
          h('span', { className: 'asa-team-head-title' }, t('team.title')),
          h('span', { className: 'asa-team-summary' }, t('team.summary', { running, total })),
          h(IconButton, {
            iconName: 'refresh',
            label: t('team.refresh'),
            onClick: refreshTeam,
            disabled: status === 'loading' || status === 'refreshing',
          }),
          h(IconButton, {
            iconName: 'close',
            label: t('team.close'),
            onClick: () => setOpen(false),
          }),
        ),
        h(
          'div',
          { className: 'asa-team-body' },
          (status === 'loading' || status === 'refreshing') && data === null
            ? h('div', { className: 'asa-team-state' }, t('team.loading'))
            : null,
          status === 'timeout' && data === null
            ? h(
                'div',
                { className: 'asa-team-state' },
                h('span', { className: 'asa-team-error-title' }, t('team.timeout')),
                h(Button, { label: t('team.retry'), onClick: refreshTeam }),
              )
            : null,
          status === 'error' && data === null
            ? h(
                'div',
                { className: 'asa-team-state asa-team-error' },
                h('span', { className: 'asa-team-error-title' }, t('team.error')),
                error ? h('span', { className: 'asa-team-error-detail' }, describeError(error)) : null,
                h(Button, { label: t('team.retry'), onClick: refreshTeam }),
              )
            : null,
          data !== null
            ? h(
                'div',
                { className: 'asa-team-tree-wrap' },
                h(
                  'div',
                  { className: 'asa-team-root-row' },
                  h('span', { className: 'asa-team-root-mark' }, icon('teamTree', 13)),
                  h('span', { className: 'asa-team-name asa-team-root-name' }, rootLabel),
                  rootId === currentId
                    ? h('span', { className: 'asa-team-current' }, t('team.current'))
                    : null,
                  h('span', { className: 'asa-team-meta' }, shortId(rootId)),
                ),
                rootChildren.length > 0
                  ? h(
                      'ul',
                      { className: 'asa-team-tree' },
                      rootChildren.map((node) => renderNode(node, 1)),
                    )
                  : h('div', { className: 'asa-team-empty' }, t('team.empty')),
                data.truncated
                  ? h(
                      'div',
                      { className: 'asa-team-truncated' },
                      t('team.truncated', { count: loadedNodes.length }),
                    )
                  : null,
              )
            : null,
          status === 'error' && data !== null
            ? h('div', { className: 'asa-team-error asa-team-error-inline' }, t('team.error'))
            : null,
        ),
      )

      return h(React.Fragment, null, button, panel)
    }

    /* ---------------------------------------------------------- agent editor */

    function emptyAgentDraft() {
      return {
        id: undefined,
        name: '',
        displayName: '',
        description: '',
        systemPrompt: '',
        mode: 'spawn',
        provider: '',
        model: '',
        reasoningEffort: '',
        maxDepth: 1,
        tools: null,
        skills: [],
      }
    }

    function agentDraftOf(agent) {
      if (!agent) return emptyAgentDraft()
      return {
        id: agent.id,
        name: agent.name ?? '',
        displayName: agent.displayName ?? '',
        description: agent.description ?? '',
        systemPrompt: agent.systemPrompt ?? '',
        mode: agent.mode === 'fork' ? 'fork' : 'spawn',
        provider: agent.provider ?? '',
        model: agent.model ?? '',
        reasoningEffort: agent.reasoningEffort ?? '',
        maxDepth: Number.isFinite(agent.maxDepth) ? agent.maxDepth : 1,
        tools: Array.isArray(agent.tools) && agent.tools.length > 0 ? agent.tools.slice() : null,
        skills: Array.isArray(agent.skills) ? agent.skills.slice() : [],
      }
    }

    function AgentEditor(props) {
      const { data, draft, onChange, onSave, onCancel, busy, error, listsStatus } = props
      const [toolFilter, setToolFilter] = useState('')
      const [showAdvanced, setShowAdvanced] = useState(false)
      const efforts = useModelEfforts(draft.provider, draft.model)

      const providers = data.models || []
      const modelListHint = Array.isArray(data.models)
        ? t('agent.field.modelHint')
        : listsStatus === 'error'
          ? t('lists.failed')
          : t('lists.modelLoading')
      const providerModels = useMemo(() => {
        const found = providers.find((provider) => provider.id === draft.provider)
        return found ? found.models : []
      }, [providers, draft.provider])

      const allTools = draft.tools === null
      const selectedTools = allTools ? [] : draft.tools
      const filteredTools = useMemo(() => {
        const query = toolFilter.trim().toLowerCase()
        const tools = data.tools || []
        if (query === '') return tools
        return tools.filter((name) => name.toLowerCase().includes(query))
      }, [data.tools, toolFilter])

      const skillOptions = data.skills || []

      const set = (patch) => onChange({ ...draft, ...patch })

      const toggleTool = (name) => {
        const current = allTools ? [] : selectedTools.slice()
        const next = current.includes(name) ? current.filter((item) => item !== name) : [...current, name]
        set({ tools: next.length === 0 ? null : next })
      }

      const toggleSkill = (name) => {
        const current = draft.skills.slice()
        set({
          skills: current.includes(name) ? current.filter((item) => item !== name) : [...current, name],
        })
      }

      const effortOptions = useMemo(() => {
        const options = [{ value: '', label: t('agent.field.effortInherit') }]
        for (const effort of efforts.efforts || []) {
          options.push({ value: effort.id, label: effort.name || effort.id })
        }
        if (draft.reasoningEffort !== '' && !options.some((option) => option.value === draft.reasoningEffort)) {
          options.push({ value: draft.reasoningEffort, label: draft.reasoningEffort })
        }
        return options
      }, [efforts, draft.reasoningEffort])

      const effortHint = (() => {
        if (draft.model === '') return t('agent.field.effortHint')
        if (efforts.status === 'loading') return t('agent.field.effortLoading')
        if (efforts.status === 'ready' && (efforts.efforts || []).length === 0) {
          return t('agent.field.effortUnavailable')
        }
        if (efforts.status === 'error') return t('agent.field.effortUnavailable')
        return t('agent.field.effortHint')
      })()

      return h(
        'div',
        { className: 'asa-form' },
        error ? h('div', { className: 'asa-form-error', role: 'alert' }, error) : null,

        h(
          'div',
          { className: 'asa-form-section' },
          h(Field, { label: t('agent.field.name'), hint: t('agent.field.nameHint'), required: true },
            h(TextInput, {
              value: draft.name,
              mono: true,
              placeholder: t('agent.field.namePlaceholder'),
              onChange: (value) => set({ name: value }),
            }),
          ),
          h(Field, { label: t('agent.field.displayName'), hint: t('agent.field.displayNameHint') },
            h(TextInput, {
              value: draft.displayName,
              placeholder: t('agent.field.displayNamePlaceholder'),
              onChange: (value) => set({ displayName: value }),
            }),
          ),
          h(Field, { label: t('agent.field.description'), hint: t('agent.field.descriptionHint') },
            h(TextArea, {
              value: draft.description,
              rows: 2,
              placeholder: t('agent.field.descriptionPlaceholder'),
              onChange: (value) => set({ description: value }),
            }),
          ),
        ),

        h(
          'div',
          { className: 'asa-form-section' },
          h(Field, { label: t('agent.field.mode'), hint: t('agent.field.modeHint') },
            h(Segmented, {
              label: t('agent.field.mode'),
              value: draft.mode,
              onChange: (value) => set({ mode: value }),
              options: [
                { value: 'spawn', label: t('agent.mode.spawn'), hint: t('agent.mode.spawnHint') },
                { value: 'fork', label: t('agent.mode.fork'), hint: t('agent.mode.forkHint') },
              ],
            }),
          ),
        ),

        h(
          'div',
          { className: 'asa-form-section' },
          h(Field, { label: t('agent.field.provider') },
            h(Select, {
              value: draft.provider,
              onChange: (value) => set({ provider: value, model: '', reasoningEffort: '' }),
              options: [
                { value: '', label: t('agent.model.inherit') },
                ...providers.map((provider) => ({
                  value: provider.id,
                  label: provider.name || provider.id,
                })),
              ],
            }),
          ),
          h(Field, { label: t('agent.field.model'), hint: modelListHint },
            h(Select, {
              value: draft.model,
              disabled: draft.provider === '',
              onChange: (value) => set({ model: value, reasoningEffort: '' }),
              options: [
                { value: '', label: t('agent.model.inherit') },
                ...providerModels.map((model) => ({
                  value: model.id,
                  label: model.name || model.id,
                })),
              ],
            }),
          ),
          h(Field, { label: t('agent.field.effort'), hint: effortHint },
            h(Select, {
              value: draft.reasoningEffort,
              disabled: draft.model === '' || (efforts.status === 'ready' && (efforts.efforts || []).length === 0),
              onChange: (value) => set({ reasoningEffort: value }),
              options: effortOptions,
            }),
          ),
        ),

        h(
          'div',
          { className: 'asa-form-section' },
          h(Field, { label: t('agent.field.tools'), hint: t('agent.field.toolsHint') },
            h(Check, {
              checked: allTools,
              label: t('agent.field.toolsAll'),
              onChange: (checked) => set({ tools: checked ? null : [] }),
            }),
            allTools
              ? null
              : h(
                  'div',
                  { className: 'asa-multi' },
                  h('div', { className: 'asa-multi-head' },
                    h(TextInput, {
                      value: toolFilter,
                      placeholder: t('agent.field.toolsFilter'),
                      onChange: setToolFilter,
                    }),
                    h(Button, {
                      tone: 'ghost',
                      label: t('action.clearAll'),
                      onClick: () => set({ tools: null }),
                    }),
                  ),
                  h(
                    'div',
                    { className: 'asa-multi-list' },
                    filteredTools.length === 0
                      ? h('div', { className: 'asa-dim' }, t('agent.field.toolsEmpty'))
                      : filteredTools.map((name) =>
                          h(Check, {
                            key: name,
                            checked: selectedTools.includes(name),
                            label: name,
                            onChange: () => toggleTool(name),
                          }),
                        ),
                  ),
                ),
          ),
          h(Field, { label: t('agent.field.skills'), hint: t('agent.field.skillsHint') },
            skillOptions.length === 0
              ? h('div', { className: 'asa-dim' }, t('agent.field.skillsEmpty'))
              : h(
                  'div',
                  { className: 'asa-multi' },
                  h(
                    'div',
                    { className: 'asa-multi-list asa-multi-tall' },
                    skillOptions.map((skill) =>
                      h(Check, {
                        key: skill.name,
                        checked: draft.skills.includes(skill.name),
                        label: skill.name,
                        detail: skill.description,
                        onChange: () => toggleSkill(skill.name),
                      }),
                    ),
                  ),
                ),
            draft.skills.some((name) => !skillOptions.some((skill) => skill.name === name))
              ? h('div', { className: 'asa-warn' }, t('agent.field.skillsMissing'))
              : null,
          ),
        ),

        h(
          'div',
          { className: 'asa-form-section' },
          h(
            'button',
            {
              type: 'button',
              className: 'asa-disclosure',
              onClick: () => setShowAdvanced(!showAdvanced),
              'aria-expanded': showAdvanced,
            },
            h('span', { className: classNames('asa-disclosure-mark', showAdvanced ? 'asa-open' : '') }, icon('chevron', 12)),
            t('agent.advanced'),
          ),
          showAdvanced
            ? [
                h(Field, { key: 'depth', label: t('agent.field.maxDepth'), hint: t('agent.field.maxDepthHint') },
                  h(NumberInput, {
                    value: draft.maxDepth,
                    min: 0,
                    max: 6,
                    onChange: (value) => set({ maxDepth: Math.max(0, Math.min(6, value)) }),
                  }),
                ),
                h(Field, { key: 'prompt', label: t('agent.field.systemPrompt'), hint: t('agent.field.systemPromptHint') },
                  h(TextArea, {
                    value: draft.systemPrompt,
                    rows: 4,
                    placeholder: t('agent.field.systemPromptPlaceholder'),
                    onChange: (value) => set({ systemPrompt: value }),
                  }),
                ),
              ]
            : null,
        ),

        h(
          'div',
          { className: 'asa-form-actions' },
          h(Button, { tone: 'primary', label: busy ? t('action.saving') : t('action.save'), onClick: onSave, disabled: busy }),
          h(Button, { label: t('action.cancel'), onClick: onCancel, disabled: busy }),
        ),
      )
    }

    /* ---------------------------------------------------------- skill editor */

    function emptySkillDraft() {
      return {
        originalName: '',
        name: '',
        description: '',
        whenToUse: '',
        content: '',
        scope: 'global',
        workspaces: [],
      }
    }

    function workspaceValueOf(skill, workspaces) {
      const rows = []
      const bindingWorkspaces = skill?.binding?.workspaces ?? []
      for (const workspace of workspaces || []) {
        const existing = bindingWorkspaces.find((entry) => samePath(entry.path, workspace.path))
        rows.push({
          path: workspace.path,
          title: workspace.title,
          // The provider discovers project skills from the nearest `.git` root.
          projectRoot: existing?.root ?? workspace.projectRoot ?? workspace.path,
          included: existing !== undefined,
          mode: existing?.mode === 'sessions' ? 'sessions' : 'workspace',
          sessions: existing?.sessions ? existing.sessions.slice() : [],
          expanded: false,
        })
      }
      return rows
    }

    function skillDraftOf(skill, data) {
      const workspaces = data?.workspaces || []
      const workflowOnly = data?.activeWorkflow?.isDefault === false
      if (!skill) {
        const draft = emptySkillDraft()
        draft.workspaces = workspaceValueOf(undefined, workspaces)
        draft.scope = workflowOnly ? 'workflow' : 'global'
        return draft
      }
      const local = skill.source === 'workflow' || skill.scope === 'workflow'
      return {
        originalName: skill.name,
        name: skill.name,
        description: skill.description ?? '',
        whenToUse: skill.whenToUse ?? '',
        content: skill.content ?? '',
        scope: local ? 'workflow' : skill.scope === 'global' ? 'global' : 'project',
        workspaces: workspaceValueOf(skill, workspaces),
      }
    }

    function WorkspacePicker(props) {
      const { data, rows, onChange, listsStatus } = props
      const sessionsByWorkspace = useMemo(() => {
        const map = new Map()
        for (const session of data.sessions || []) {
          if (typeof session.workspacePath !== 'string' || session.workspacePath === '') continue
          const key = session.workspacePath.toLowerCase()
          const list = map.get(key) || []
          list.push(session)
          map.set(key, list)
        }
        return map
      }, [data.sessions])
      const sessionsReady = Array.isArray(data.sessions)
      const sessionsFailed = !sessionsReady && listsStatus === 'error'
      const sessionsLoading = !sessionsReady && !sessionsFailed

      const patchRow = (index, patch) => {
        onChange(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)))
      }

      const sessionsOf = (row) => sessionsByWorkspace.get(row.path.toLowerCase()) || []

      if (rows.length === 0) return h('div', { className: 'asa-dim' }, t('skill.field.workspacesEmpty'))

      return h(
        'div',
        { className: 'asa-ws' },
        rows.map((row, index) => {
          const sessions = sessionsOf(row)
          const selectedCount = row.sessions.length
          return h(
            'div',
            { key: row.path, className: 'asa-ws-row', 'data-included': row.included ? 'true' : 'false' },
            h(
              'div',
              { className: 'asa-ws-head' },
              h(Check, {
                checked: row.included,
                label: row.title || row.path,
                detail:
                  row.projectRoot && !samePath(row.projectRoot, row.path)
                    ? `${shortPath(row.path, 26)} → ${shortPath(row.projectRoot, 26)}`
                    : shortPath(row.path, 42),
                onChange: (checked) =>
                  patchRow(index, {
                    included: checked,
                    mode: checked && row.mode !== 'sessions' ? 'workspace' : row.mode,
                  }),
              }),
              h(
                'div',
                { className: 'asa-ws-tools' },
                h(
                  'span',
                  { className: 'asa-dim asa-ws-count' },
                  sessionsReady ? formatCount(t('panel.sessionCount'), sessions.length) : '—',
                ),
                row.included
                  ? h(IconButton, {
                      iconName: 'chevron',
                      label: row.expanded ? t('action.collapse') : t('action.expand'),
                      onClick: () => patchRow(index, { expanded: !row.expanded }),
                    })
                  : null,
              ),
            ),
            row.included && row.expanded
              ? h(
                  'div',
                  { className: 'asa-ws-body' },
                  h(Segmented, {
                    label: t('skill.field.workspaces'),
                    value: row.mode,
                    onChange: (value) => patchRow(index, { mode: value }),
                    options: [
                      { value: 'workspace', label: t('skill.workspace.nextNew'), hint: t('skill.workspace.nextNewHint') },
                      { value: 'sessions', label: t('skill.workspace.sessions'), hint: t('skill.workspace.sessionsHint') },
                    ],
                  }),
                  row.mode === 'sessions'
                    ? !sessionsReady
                      ? h(
                          'div',
                          { className: sessionsFailed ? 'asa-warn' : 'asa-dim' },
                          sessionsFailed ? t('lists.failed') : t('lists.sessionLoading'),
                        )
                      : sessions.length === 0
                        ? h('div', { className: 'asa-warn' }, t('skill.workspace.sessionsNone'))
                        : h(
                          'div',
                          { className: 'asa-multi asa-multi-sessions' },
                          h(
                            'div',
                            { className: 'asa-multi-head' },
                            h('span', { className: 'asa-dim' },
                              formatCount(t('panel.count'), selectedCount)),
                            h(Button, {
                              tone: 'ghost',
                              label: t('skill.workspace.sessionsAll'),
                              onClick: () =>
                                patchRow(index, {
                                  sessions:
                                    selectedCount === sessions.length
                                      ? []
                                      : sessions.map((session) => session.id),
                                }),
                            }),
                          ),
                          h(
                            'div',
                            { className: 'asa-multi-list asa-multi-tall' },
                            sessions.map((session) =>
                              h(Check, {
                                key: session.id,
                                checked: row.sessions.includes(session.id),
                                label: session.title || session.id.slice(0, 8),
                                detail: session.id,
                                onChange: (checked) =>
                                  patchRow(index, {
                                    sessions: checked
                                      ? [...row.sessions, session.id]
                                      : row.sessions.filter((id) => id !== session.id),
                                  }),
                              }),
                            ),
                          ),
                          )
                    : null,
                  row.mode === 'sessions' && sessionsReady && row.sessions.length === 0
                    ? h('div', { className: 'asa-warn' }, t('skill.workspace.sessionsPick'))
                    : null,
                )
              : null,
          )
        }),
      )
    }

    function SkillEditor(props) {
      const { data, draft, onChange, onSave, onCancel, busy, error, listsStatus } = props
      const set = (patch) => onChange({ ...draft, ...patch })
      const workflowOnly = draft.scope === 'workflow' || data?.activeWorkflow?.isDefault === false

      const setScope = (scope) => {
        if (scope === draft.scope) return
        if (scope === 'project' && !draft.workspaces.some((row) => row.included) && draft.workspaces.length > 0) {
          set({
            scope,
            workspaces: draft.workspaces.map((row, index) =>
              index === 0 ? { ...row, included: true, expanded: true, mode: 'workspace' } : row,
            ),
          })
          return
        }
        set({ scope })
      }

      const targets = useMemo(() => {
        const name = draft.name.trim() || '<name>'
        if (draft.scope === 'workflow') {
          const root = data.paths?.workflowSkills || data.paths?.workflow || '~/.dsh/agent-skill/workflows'
          return [`${root}/${name}/SKILL.md`]
        }
        if (draft.scope === 'global') {
          const root = data.paths?.globalSkills || '~/.dsh/skills'
          return [`${root}/${name}/SKILL.md`]
        }
        const list = []
        for (const row of draft.workspaces.filter((entry) => entry.included)) {
          const root = row.projectRoot || row.path
          if (row.mode === 'workspace') list.push(`${root}/.dsh/skills/${name}/SKILL.md`)
          else list.push(t('skill.workspace.managed'))
        }
        return list
      }, [data.paths, draft.name, draft.scope, draft.workspaces])

      return h(
        'div',
        { className: 'asa-form' },
        error ? h('div', { className: 'asa-form-error', role: 'alert' }, error) : null,

        h(
          'div',
          { className: 'asa-form-section' },
          h(Field, { label: t('skill.field.name'), hint: t('skill.field.nameHint'), required: true },
            h(TextInput, {
              value: draft.name,
              mono: true,
              placeholder: t('skill.field.namePlaceholder'),
              onChange: (value) => set({ name: value }),
            }),
          ),
          h(Field, { label: t('skill.field.description'), hint: t('skill.field.descriptionHint'), required: true },
            h(TextArea, {
              value: draft.description,
              rows: 2,
              placeholder: t('skill.field.descriptionPlaceholder'),
              onChange: (value) => set({ description: value }),
            }),
          ),
          h(Field, { label: t('skill.field.whenToUse'), hint: t('skill.field.whenToUseHint') },
            h(TextArea, {
              value: draft.whenToUse,
              rows: 2,
              placeholder: t('skill.field.whenToUsePlaceholder'),
              onChange: (value) => set({ whenToUse: value }),
            }),
          ),
        ),

        h(
          'div',
          { className: 'asa-form-section' },
          workflowOnly
            ? h(Field, { label: t('skill.field.scope') },
                h('div', { className: 'asa-dim' }, t('skill.field.scope.workflow')),
                h('div', { className: 'asa-dim' }, t('skill.field.scope.workflowHint')),
              )
            : h(Field, { label: t('skill.field.scope') },
                h(Segmented, {
                  label: t('skill.field.scope'),
                  value: draft.scope,
                  onChange: setScope,
                  options: [
                    { value: 'global', label: t('skill.field.scope.global'), hint: t('skill.field.scope.globalHint') },
                    { value: 'project', label: t('skill.field.scope.project'), hint: t('skill.field.scope.projectHint') },
                  ],
                }),
              ),
          !workflowOnly && draft.scope === 'project'
            ? h(Field, { label: t('skill.field.workspaces'), hint: t('skill.field.workspacesHint') },
                h(WorkspacePicker, {
                  data,
                  rows: draft.workspaces,
                  onChange: (workspaces) => set({ workspaces }),
                  listsStatus,
                }),
              )
            : null,
          h(Field, {
            label: t('skill.workspace.target'),
            hint: draft.scope === 'workflow' ? t('skill.workflow.targetHint') : undefined,
          },
            h(
              'div',
              { className: 'asa-targets' },
              targets.map((target, index) =>
                h('code', { key: `${target}-${index}`, className: 'asa-target', title: target }, target),
              ),
            ),
          ),
        ),

        h(
          'div',
          { className: 'asa-form-section' },
          h(Field, { label: t('skill.field.content'), hint: t('skill.field.contentHint') },
            h(TextArea, {
              value: draft.content,
              rows: 10,
              mono: true,
              placeholder: t('skill.field.contentPlaceholder'),
              onChange: (value) => set({ content: value }),
            }),
            h(
              'div',
              { className: classNames('asa-dim', byteLength(draft.content) > 48 * 1024 ? 'asa-warn' : '') },
              t('skill.field.contentSize', { n: byteLength(draft.content) }),
            ),
          ),
        ),

        h(
          'div',
          { className: 'asa-form-actions' },
          h(Button, { tone: 'primary', label: busy ? t('action.saving') : t('action.save'), onClick: onSave, disabled: busy }),
          h(Button, { label: t('action.cancel'), onClick: onCancel, disabled: busy }),
        ),
      )
    }

    /* ----------------------------------------------------------------- cards */

    function SortHandle(props) {
      return h(
        'button',
        {
          type: 'button',
          className: 'asa-sort-handle',
          title: props.label,
          'aria-label': props.label,
          disabled: props.disabled === true,
          draggable: false,
          onDragStart: (event) => event.preventDefault(),
          onPointerDown: (event) => {
            event.preventDefault()
            event.stopPropagation()
            props.onPointerDown?.(event)
          },
          // A click on the handle must never open the card editor.
          onClick: (event) => {
            event.preventDefault()
            event.stopPropagation()
          },
        },
        icon('sortDots', 12),
      )
    }

    function ModalShell(props) {
      const { title, hint, onClose, children, wide } = props
      return h(
        'div',
        {
          className: 'asa-modal-backdrop',
          role: 'presentation',
          onClick: (event) => {
            if (event.target === event.currentTarget) onClose?.()
          },
        },
        h(
          'div',
          {
            className: classNames('asa-modal', wide === true ? 'asa-modal-wide' : ''),
            role: 'dialog',
            'aria-modal': 'true',
            'aria-label': title,
          },
          h(
            'div',
            { className: 'asa-modal-head' },
            h('div', { className: 'asa-modal-title' }, title),
            h(IconButton, { iconName: 'close', label: t('action.cancel'), onClick: onClose }),
          ),
          hint ? h('div', { className: 'asa-modal-hint' }, hint) : null,
          h('div', { className: 'asa-modal-body' }, children),
        ),
      )
    }

    function ConfirmModal(props) {
      const { title, message, confirmLabel, onConfirm, onCancel, busy } = props
      return h(
        ModalShell,
        { title, onClose: onCancel },
        h('div', { className: 'asa-modal-message' }, message),
        h(
          'div',
          { className: 'asa-modal-actions' },
          h(Button, { label: t('action.cancel'), onClick: onCancel, disabled: busy }),
          h(Button, {
            tone: 'danger',
            label: confirmLabel,
            onClick: onConfirm,
            disabled: busy,
          }),
        ),
      )
    }

    function WorkflowBar(props) {
      const { workflows, activeId, defaultId, busy, onActivate, onNew, onEdit, onDelete } = props
      return h(
        'section',
        { className: 'asa-workflows', 'aria-label': t('workflow.title') },
        h(
          'div',
          { className: 'asa-workflows-head' },
          h('div', { className: 'asa-workflows-title' }, t('workflow.title')),
          h('div', { className: 'asa-workflows-hint' }, t('workflow.hint')),
          h('span', { className: 'asa-card-spacer' }),
          h(Button, {
            tone: 'primary',
            iconName: 'plus',
            label: t('workflow.new'),
            onClick: onNew,
            disabled: busy,
          }),
        ),
        h(
          'div',
          { className: 'asa-workflow-list' },
          workflows.map((workflow) =>
            h(
              'div',
              {
                key: workflow.id,
                className: classNames('asa-workflow', workflow.active ? 'asa-workflow-active' : ''),
              },
              h(
                'button',
                {
                  type: 'button',
                  className: 'asa-workflow-main',
                  disabled: busy,
                  'aria-pressed': workflow.active ? 'true' : 'false',
                  title: workflow.description || workflow.name,
                  onClick: () => {
                    if (!workflow.active) onActivate(workflow.id)
                  },
                },
                h(
                  'span',
                  { className: 'asa-workflow-name-row' },
                  h('span', { className: 'asa-workflow-name' }, workflow.name),
                  workflow.active ? h(Badge, { tone: 'brand' }, t('workflow.active')) : null,
                  String(workflow.ciGate ?? '').trim() !== ''
                    ? h(Badge, { tone: 'brand' }, t('workflow.ciBadge'))
                    : null,
                ),
                workflow.description
                  ? h('span', { className: 'asa-workflow-desc' }, workflow.description)
                  : null,
                h(
                  'span',
                  { className: 'asa-workflow-counts' },
                  `${formatCount(t('workflow.agents'), workflow.agentCount || 0)} · ${formatCount(
                    t('workflow.skills'),
                    workflow.skillCount || 0,
                  )}`,
                ),
              ),
              h(
                'div',
                { className: 'asa-workflow-actions' },
                h(IconButton, {
                  iconName: 'edit',
                  label: t('workflow.edit'),
                  onClick: () => onEdit(workflow),
                  disabled: busy,
                }),
                workflow.id !== defaultId
                  ? h(IconButton, {
                      iconName: 'trash',
                      label: t('workflow.delete'),
                      tone: 'danger',
                      onClick: () => onDelete(workflow),
                      disabled: busy,
                    })
                  : null,
              ),
            ),
          ),
        ),
      )
    }

    function WorkflowDialog(props) {
      const { dialog, busy, error, onChange, onSave, onCancel } = props
      const editing = typeof dialog.id === 'string' && dialog.id !== ''
      return h(
        ModalShell,
        {
          title: t(editing ? 'workflow.editTitle' : 'workflow.newTitle'),
          onClose: onCancel,
        },
        error ? h('div', { className: 'asa-form-error', role: 'alert' }, error) : null,
        h(
          'div',
          { className: 'asa-form' },
          h(
            Field,
            { label: t('workflow.name'), required: true },
            h(TextInput, {
              value: dialog.name,
              placeholder: t('workflow.namePlaceholder'),
              onChange: (value) => onChange({ ...dialog, name: value }),
            }),
          ),
          h(
            Field,
            { label: t('workflow.description') },
            h(TextArea, {
              value: dialog.description ?? '',
              rows: 3,
              placeholder: t('workflow.descriptionPlaceholder'),
              onChange: (value) => onChange({ ...dialog, description: value }),
            }),
          ),
          h(
            Field,
            { label: t('workflow.ciGate'), hint: t('workflow.ciGateHint') },
            h(TextArea, {
              value: dialog.ciGate ?? '',
              rows: 6,
              mono: true,
              placeholder: t('workflow.ciGatePlaceholder'),
              onChange: (value) => onChange({ ...dialog, ciGate: value }),
            }),
          ),
          h(
            'div',
            { className: 'asa-modal-actions' },
            h(Button, { label: t('action.cancel'), onClick: onCancel, disabled: busy }),
            h(Button, {
              tone: 'primary',
              label: t('action.save'),
              onClick: onSave,
              disabled: busy || String(dialog.name ?? '').trim() === '',
            }),
          ),
        ),
      )
    }

    function CopyDialog(props) {
      const { picker, workflows, busy, error, onPick, onClose } = props
      const targets = (workflows || []).filter((workflow) => workflow.id !== picker.sourceWorkflowId)
      const title =
        picker.kind === 'agent'
          ? t('workflow.copyAgent', { name: picker.name })
          : t('workflow.copySkill', { name: picker.name })
      return h(
        ModalShell,
        {
          title: t('workflow.copyTitle'),
          hint: picker.kind === 'agent' ? t('workflow.copyHintAgent') : t('workflow.copyHintSkill'),
          onClose,
        },
        error ? h('div', { className: 'asa-form-error', role: 'alert' }, error) : null,
        h('div', { className: 'asa-copy-subject' }, title),
        targets.length === 0
          ? h('div', { className: 'asa-copy-empty' }, t('workflow.copyEmpty'))
          : [
              h('div', { key: 'label', className: 'asa-copy-label' }, t('workflow.copyTarget')),
              h(
                'div',
                { key: 'list', className: 'asa-copy-list' },
                targets.map((workflow) =>
                  h(
                    'button',
                    {
                      key: workflow.id,
                      type: 'button',
                      className: 'asa-copy-target',
                      disabled: busy,
                      onClick: () => onPick(workflow.id),
                    },
                    h(
                      'span',
                      { className: 'asa-copy-target-name' },
                      workflow.name,
                      workflow.active ? h(Badge, { tone: 'brand' }, t('workflow.active')) : null,
                    ),
                    h(
                      'span',
                      { className: 'asa-copy-target-meta' },
                      `${formatCount(t('workflow.agents'), workflow.agentCount || 0)} · ${formatCount(
                        t('workflow.skills'),
                        workflow.skillCount || 0,
                      )}`,
                    ),
                  ),
                ),
              ),
            ],
      )
    }

    function AgentCard(props) {
      const { agent, data, onEdit, onDelete, onCopy, confirm, onConfirm, onCancelConfirm, busy, sortable } = props
      const skills = data.skills || []
      const chips = (agent.skills || []).map((name) => ({
        key: name,
        label: skills.some((skill) => skill.name === name) ? name : `${name} ⚠`,
        tone: skills.some((skill) => skill.name === name) ? undefined : 'warn',
        title: skills.some((skill) => skill.name === name) ? undefined : t('panel.missingSkill'),
      }))
      const toolSummary =
        agent.tools === null || agent.tools === undefined
          ? t('panel.allTools')
          : formatCount(t('panel.toolCount'), agent.tools.length)
      const route =
        agent.model === undefined || agent.provider === undefined
          ? t('agent.model.inherit')
          : `${agent.provider}/${agent.model}${agent.reasoningEffort ? ` · ${agent.reasoningEffort}` : ''}`

      return h(
        'div',
        {
          className: 'asa-card',
          'data-sort-card': 'true',
          'data-sort-key': agent.id,
          'data-sort-active': sortable?.active ? 'true' : 'false',
          draggable: false,
          onDragStart: (event) => event.preventDefault(),
        },
        h(
          'div',
          { className: 'asa-card-head' },
          h(SortHandle, {
            label: t('panel.sortHint'),
            disabled: sortable?.disabled === true,
            onPointerDown: sortable?.onHandleDown,
          }),
          h('span', { className: 'asa-card-title asa-mono' }, agent.name),
          agent.displayName && agent.displayName !== agent.name
            ? h('span', { className: 'asa-card-sub' }, agent.displayName)
            : null,
          h('span', { className: 'asa-card-spacer' }),
          confirm
            ? [
                h(Button, { key: 'c', tone: 'danger', label: t('action.confirm'), onClick: onConfirm, disabled: busy }),
                h(Button, { key: 'x', label: t('action.cancel'), onClick: onCancelConfirm, disabled: busy }),
              ]
            : [
                h(IconButton, { key: 'copy', iconName: 'copy', label: t('action.copy'), onClick: onCopy }),
                h(IconButton, { key: 'e', iconName: 'edit', label: t('action.edit'), onClick: onEdit }),
                h(IconButton, { key: 'd', iconName: 'trash', label: t('action.delete'), tone: 'danger', onClick: onDelete }),
              ],
        ),
        h(
          'div',
          { className: 'asa-card-badges' },
          h(Badge, { tone: agent.mode === 'fork' ? 'brand' : undefined, iconName: 'bot' },
            agent.mode === 'fork' ? 'fork' : 'spawn'),
          h(Badge, { title: route }, agent.model === undefined ? t('agent.model.inherit') : `${agent.provider}/${agent.model}`),
          agent.reasoningEffort ? h(Badge, null, agent.reasoningEffort) : null,
          h(Badge, null, toolSummary),
        ),
        agent.description ? h('div', { className: 'asa-card-desc' }, agent.description) : null,
        h(ChipList, { items: chips, empty: t('panel.noSkills') }),
      )
    }

    function SkillCard(props) {
      const { skill, data, onEdit, onDelete, onCopy, confirm, onConfirm, onCancelConfirm, busy, sortable } = props
      const usedBy = (data.agents || []).filter((agent) => (agent.skills || []).includes(skill.name)).length
      const binding = skill.binding
      const scopeBadge =
        skill.scope === 'workflow'
          ? t('skill.scope.workflowBadge')
          : skill.scope === 'global'
            ? t('skill.scope.globalBadge')
            : t('skill.scope.projectBadge')
      let scopeDetail = ''
      if (skill.scope === 'workflow') {
        scopeDetail = data.activeWorkflow?.name || ''
      } else if (skill.scope === 'global') {
        scopeDetail = t('skill.field.scope.globalHint')
      } else if (binding && binding.workspaces.length > 0) {
        const names = binding.workspaces.map((entry) => entry.title || entry.path)
        const sessionCount = binding.sessions.length
        scopeDetail = sessionCount > 0
          ? `${names.join('、')} · ${formatCount(t('panel.sessionCount'), sessionCount)}`
          : names.join('、')
      } else if (skill.workspaceName) {
        scopeDetail = skill.workspaceName
      }

      return h(
        'div',
        {
          className: 'asa-card',
          'data-sort-card': 'true',
          'data-sort-key': skill.name,
          'data-sort-active': sortable?.active ? 'true' : 'false',
          draggable: false,
          onDragStart: (event) => event.preventDefault(),
        },
        h(
          'div',
          { className: 'asa-card-head' },
          h(SortHandle, {
            label: t('panel.sortHint'),
            disabled: sortable?.disabled === true,
            onPointerDown: sortable?.onHandleDown,
          }),
          h('span', { className: 'asa-card-title asa-mono' }, skill.name),
          h(Badge, { tone: skill.scope === 'global' ? undefined : 'brand' }, scopeBadge),
          h(
            Badge,
            null,
            skill.source === 'workflow'
              ? t('skill.source.workflow')
              : skill.source === 'managed'
                ? t('skill.source.managed')
                : t('skill.source.filesystem'),
          ),
          h('span', { className: 'asa-card-spacer' }),
          confirm
            ? [
                h(Button, { key: 'c', tone: 'danger', label: t('action.confirm'), onClick: onConfirm, disabled: busy }),
                h(Button, { key: 'x', label: t('action.cancel'), onClick: onCancelConfirm, disabled: busy }),
              ]
            : [
                h(IconButton, { key: 'copy', iconName: 'copy', label: t('action.copy'), onClick: onCopy }),
                h(IconButton, { key: 'e', iconName: 'edit', label: t('action.edit'), onClick: onEdit }),
                h(IconButton, { key: 'd', iconName: 'trash', label: t('action.delete'), tone: 'danger', onClick: onDelete }),
              ],
        ),
        h('div', { className: 'asa-card-desc' }, skill.description),
        scopeDetail ? h('div', { className: 'asa-card-meta' }, scopeDetail) : null,
        h(
          'div',
          { className: 'asa-card-foot' },
          h('span', { className: 'asa-dim asa-path', title: skill.path },
            skill.path ? shortPath(skill.path, 46) : t('skill.workspace.managed')),
          h('span', { className: 'asa-card-spacer' }),
          usedBy > 0 ? h('span', { className: 'asa-dim' }, formatCount(t('panel.usedBy'), usedBy)) : null,
        ),
      )
    }

    /* ---------------------------------------------------------------- column */

    function Column(props) {
      const { title, hint, count, onNew, children, editorTitle, editing, onCloseEditor } = props
      return h(
        'section',
        { className: 'asa-col' },
        h(
          'div',
          { className: 'asa-col-head' },
          editing
            ? h(
                'div',
                { className: 'asa-col-head-main' },
                h(IconButton, { iconName: 'close', label: t('action.cancel'), onClick: onCloseEditor }),
                h('span', { className: 'asa-col-title' }, editorTitle),
              )
            : h(
                'div',
                { className: 'asa-col-head-main' },
                h('span', { className: 'asa-col-title' }, title),
                h('span', { className: 'asa-col-count' }, formatCount(t('panel.count'), count)),
                h('span', { className: 'asa-col-hint' }, hint),
              ),
          editing
            ? null
            : h(Button, { tone: 'primary', iconName: 'plus', label: t('action.new'), onClick: onNew }),
        ),
        children,
      )
    }

    /* ------------------------------------------------------------------ page */

    /**
     * One thrown render blanks a slot entry; keep a readable failure surface and
     * a retry instead of leaving the main column empty.
     */
    class Boundary extends React.Component {
      constructor(props) {
        super(props)
        this.state = { error: null }
        this.retry = this.retry.bind(this)
      }

      static getDerivedStateFromError(error) {
        return { error }
      }

      componentDidCatch(error, info) {
        try {
          console.error('[dsh-agent-skill] panel crashed', error, info)
        } catch {
          /* ignore */
        }
      }

      retry() {
        this.setState({ error: null })
      }

      render() {
        if (this.state.error) {
          const message =
            this.state.error && this.state.error.message
              ? String(this.state.error.message)
              : String(this.state.error)
          return h(
            'div',
            { className: 'asa-page' },
            h(
              'div',
              { className: 'asa-placeholder' },
              h('div', { className: 'asa-placeholder-title' }, t('panel.error')),
              h('div', { className: 'asa-placeholder-hint asa-mono' }, message),
              h(Button, { tone: 'primary', label: t('panel.retry'), onClick: this.retry }),
            ),
          )
        }
        return this.props.children
      }
    }

    function PageEntry() {
      return h(Boundary, null, h(Page))
    }

    function Page() {
      const host = useHostState()
      const data = host.data
      const [agentEditor, setAgentEditor] = useState(null)
      const [skillEditor, setSkillEditor] = useState(null)
      const [busy, setBusy] = useState(false)
      const [agentError, setAgentError] = useState(null)
      const [skillError, setSkillError] = useState(null)
      const [toast, setToast] = useState(null)
      const [confirm, setConfirm] = useState(null)
      const [workflowDialog, setWorkflowDialog] = useState(null)
      const [workflowError, setWorkflowError] = useState(null)
      const [workflowDelete, setWorkflowDelete] = useState(null)
      const [copyPicker, setCopyPicker] = useState(null)
      const [copyError, setCopyError] = useState(null)
      const toastTimer = useRef(0)
      /**
       * `setBusy` is async state: two writes started in the same tick both read
       * `busy === false` and race. This ref is the synchronous mutex, and
       * `mountedRef` keeps a late response from writing state into a gone page.
       */
      const writeLockRef = useRef(false)
      const mountedRef = useRef(true)

      const showToast = useCallback((text) => {
        if (!mountedRef.current) return
        try {
          window.clearTimeout(toastTimer.current)
        } catch {
          /* ignore */
        }
        setToast(text)
        toastTimer.current = window.setTimeout(() => {
          if (mountedRef.current) setToast(null)
        }, 2600)
      }, [])

      useEffect(() => {
        // StrictMode mounts, simulates an unmount and mounts again: the cleanup
        // below must not leave every later state write looking unmounted.
        mountedRef.current = true
        return () => {
          mountedRef.current = false
          try {
            window.clearTimeout(toastTimer.current)
          } catch {
            /* ignore */
          }
        }
      }, [])

      // Editors are the only surfaces that show model providers or sessions.
      // Start (or retry) that slow lists read the moment one is opened.
      const editingLists = agentEditor !== null || skillEditor !== null
      const ensureLists = host.ensureLists
      useEffect(() => {
        if (editingLists) ensureLists()
      }, [editingLists, ensureLists])

      const refresh = useCallback(async () => {
        await host.reload({ fresh: true })
      }, [host])

      /**
       * Serialises every write: arrange, save, delete. Returns `false` when a
       * request is already in flight, so the second action is dropped instead of
       * queueing behind it (the store has no per-field merge, and a stale answer
       * must never overwrite a newer order).
       */
      const runExclusive = useCallback(async (task) => {
        if (writeLockRef.current) return false
        writeLockRef.current = true
        setBusy(true)
        try {
          await task()
        } finally {
          writeLockRef.current = false
          if (mountedRef.current) setBusy(false)
        }
        return true
      }, [])

      const copyCallTemplate = useCallback(async () => {
        const template = t('panel.copyTemplate')
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(template)
            showToast(t('panel.copied'))
          }
        } catch {
          showToast(t('error.request-failed'))
        }
      }, [showToast])

      /* ------------------------------------------------------------ sorting */

      const [sort, setSort] = useState(null)
      const sortRef = useRef(null)
      const listRefs = useRef({ agent: null, skill: null })
      const dataRef = useRef(data)
      dataRef.current = data
      const hostRef = useRef(host)
      hostRef.current = host
      const autoScrollRef = useRef(0)
      /** `{ node, pointerId, listener }` for the active pointer capture, if any. */
      const captureRef = useRef(null)

      const sortKeyOf = (kind) => (kind === 'agent' ? (item) => item.id : (item) => item.name)

      /**
       * The gap is computed against the *other* cards only, so the dragged card
       * is never part of its own insertion decision:
       * pointer above the i-th midpoint -> gap i, otherwise after the last card.
       * `null` means the pointer is outside this column: no candidate, no drop.
       */
      const sortGap = (kind, clientX, clientY) => {
        const list = listRefs.current[kind]
        const current = sortRef.current
        if (!list || current === null || current.kind !== kind) return null
        const bounds = list.getBoundingClientRect()
        if (
          clientX < bounds.left ||
          clientX > bounds.right ||
          clientY < bounds.top ||
          clientY > bounds.bottom
        ) {
          return null
        }
        const cards = list.querySelectorAll('[data-sort-card]')
        let gap = 0
        for (const card of cards) {
          if (card.getAttribute('data-sort-key') === current.key) continue
          const rect = card.getBoundingClientRect()
          if (clientY < rect.top + rect.height / 2) return gap
          gap += 1
        }
        return gap
      }

      const applyGap = (clientX, clientY) => {
        const current = sortRef.current
        if (current === null || current.moved !== true) return
        current.pointerX = clientX
        current.pointerY = clientY
        const gap = sortGap(current.kind, clientX, clientY)
        current.gap = gap
        setSort((previous) =>
          previous === null || previous.gap === gap ? previous : { ...previous, gap },
        )
      }

      const stopAutoScroll = () => {
        if (autoScrollRef.current !== 0) {
          try {
            window.cancelAnimationFrame(autoScrollRef.current)
          } catch {
            /* ignore */
          }
          autoScrollRef.current = 0
        }
      }

      const stepAutoScroll = () => {
        autoScrollRef.current = 0
        const current = sortRef.current
        if (current === null) return
        const list = listRefs.current[current.kind]
        if (!list) return
        const bounds = list.getBoundingClientRect()
        if (
          current.pointerX < bounds.left ||
          current.pointerX > bounds.right ||
          current.pointerY < bounds.top ||
          current.pointerY > bounds.bottom
        ) {
          return
        }
        let direction = 0
        if (current.pointerY - bounds.top < 32) direction = -1
        else if (bounds.bottom - current.pointerY < 32) direction = 1
        if (direction === 0) return
        const before = list.scrollTop
        list.scrollTop += direction * 12
        if (list.scrollTop === before) return
        // Coordinates go stale while the container scrolls: recompute from the
        // last pointer position so the gap follows the content, not the viewport.
        applyGap(current.pointerX, current.pointerY)
        autoScrollRef.current = window.requestAnimationFrame(stepAutoScroll)
      }

      const scheduleAutoScroll = () => {
        if (autoScrollRef.current !== 0) return
        autoScrollRef.current = window.requestAnimationFrame(stepAutoScroll)
      }

      /**
       * Capture is taken on the scroll container, never on the handle: the handle
       * is re-created whenever `sortableNodes` swaps the dragged card for a slot,
       * so a capture bound to it would be dropped mid-gesture. A refused capture
       * is not fatal — the window listeners still track the pointer.
       */
      const capturePointer = (kind, pointerId) => {
        const node = listRefs.current[kind]
        if (!node || typeof pointerId !== 'number') return
        if (typeof node.setPointerCapture !== 'function') return
        const listener = (event) => {
          const current = sortRef.current
          if (current === null) return
          if (current.pointerId !== event.pointerId) return
          // The browser dropped the capture (pointer removed, element detached):
          // the gesture is over, and it must not write.
          finishSort(false)
        }
        try {
          node.setPointerCapture(pointerId)
        } catch {
          return
        }
        captureRef.current = { node, pointerId, listener }
        try {
          // `lostpointercapture` does not bubble: it has to sit on the element
          // that owns the capture.
          node.addEventListener('lostpointercapture', listener, { once: true })
        } catch {
          /* ignore */
        }
      }

      const releaseCapture = () => {
        const capture = captureRef.current
        captureRef.current = null
        if (capture === null) return
        try {
          capture.node.removeEventListener('lostpointercapture', capture.listener)
        } catch {
          /* ignore */
        }
        try {
          capture.node.releasePointerCapture(capture.pointerId)
        } catch {
          /* ignore */
        }
      }

      async function commitSort(kind, key, gap) {
        const snapshot = dataRef.current
        if (!snapshot) return
        const items = kind === 'agent' ? snapshot.agents || [] : snapshot.skills || []
        const keyOf = sortKeyOf(kind)
        const from = items.findIndex((item) => keyOf(item) === key)
        if (from < 0) return
        const dragged = items[from]
        const others = items.filter((item, index) => index !== from)
        const insert = Math.max(0, Math.min(gap, others.length))
        const ordered = [...others.slice(0, insert), dragged, ...others.slice(insert)]
        if (ordered.every((item, index) => item === items[index])) return
        // The lock covers the write *and* the local apply: nothing else can
        // start in between, so the list is never shown against a superseded
        // order. The full `/state` re-read is deliberately avoided here — it
        // walks the session corpus and up to 200 title snapshots, which made a
        // drop look frozen for seconds while holding the write lock.
        const field = kind === 'agent' ? 'agents' : 'skills'
        const previousOrder = items
        await runExclusive(async () => {
          const host = hostRef.current
          const applyOrder = (nextItems) => {
            host.patch((snapshot) => ({ ...snapshot, [field]: nextItems }))
          }
          // Keep the dropped card where the user left it while the local write
          // is in flight; the response below is the final authority.
          applyOrder(ordered)
          try {
            const payload =
              kind === 'agent'
                ? await postJson(API_AGENT_ARRANGE, { ids: ordered.map((item) => item.id) })
                : await postJson(API_SKILL_ARRANGE, { names: ordered.map((item) => item.name) })
            const confirmed = kind === 'agent' ? payload?.agents : payload?.skills
            applyOrder(Array.isArray(confirmed) && confirmed.length > 0 ? confirmed : ordered)
          } catch (error) {
            applyOrder(previousOrder)
            if (mountedRef.current) showToast(describeError(error))
            await host.reload()
          }
        })
      }

      /**
       * Ends the gesture. The candidate is cleared before the capture is
       * released, so the `lostpointercapture` that release triggers is already a
       * no-op and can never re-enter this function.
       */
      const finishSort = (commit) => {
        const current = sortRef.current
        stopAutoScroll()
        sortRef.current = null
        releaseCapture()
        setSort(null)
        if (current === null || commit !== true) return
        if (current.gap === null || current.gap === undefined) return
        void commitSort(current.kind, current.key, current.gap)
      }

      const beginSort = (kind, key, event) => {
        if (sortRef.current !== null) return
        // A write owns the store right now: a drag started here would read a list
        // that the pending re-read is about to replace.
        if (writeLockRef.current) return
        if (event.button !== undefined && event.button !== 0) return
        // A second finger is not the gesture: only the primary pointer drags.
        if (event.isPrimary === false) return
        const card = event.currentTarget?.closest?.('[data-sort-card]')
        if (!card) return
        event.preventDefault()
        event.stopPropagation()
        const rect = card.getBoundingClientRect()
        const height = Math.max(24, Math.round(rect.height))
        sortRef.current = {
          kind,
          key,
          height,
          gap: null,
          moved: false,
          pointerId: event.pointerId,
          pointerType: typeof event.pointerType === 'string' ? event.pointerType : 'mouse',
          startX: event.clientX,
          startY: event.clientY,
          pointerX: event.clientX,
          pointerY: event.clientY,
        }
        capturePointer(kind, event.pointerId)
      }

      useEffect(() => {
        const onPointerMove = (event) => {
          const current = sortRef.current
          if (current === null) return
          // Only the gesture's own pointer steers the candidate: a second finger
          // must not move the slot, and must not be prevented either.
          if (event.pointerId !== current.pointerId) return
          // A mouse released outside the window never delivers its pointerup and
          // comes back with no pressed button. End the drag instead of leaving a
          // candidate that would commit on the next unrelated click.
          if (current.pointerType !== 'touch' && (event.buttons & 1) === 0) {
            finishSort(false)
            return
          }
          if (current.moved !== true) {
            // A click on the handle must not change the arrangement: require a real
            // pointer movement before the candidate becomes active.
            if (
              Math.abs(event.clientX - current.startX) < 4 &&
              Math.abs(event.clientY - current.startY) < 4
            ) {
              return
            }
            current.moved = true
            setSort({ kind: current.kind, key: current.key, height: current.height, gap: null })
          }
          event.preventDefault()
          applyGap(event.clientX, event.clientY)
          scheduleAutoScroll()
        }
        const onPointerUp = (event) => {
          const current = sortRef.current
          if (current === null) return
          if (event.pointerId !== current.pointerId) return
          // A right/middle button release is not the end of a left-button drag.
          if (event.button !== undefined && event.button !== 0) return
          if (current.moved !== true) {
            finishSort(false)
            return
          }
          applyGap(event.clientX, event.clientY)
          finishSort(true)
        }
        const onPointerCancel = (event) => {
          const current = sortRef.current
          if (current === null) return
          if (event.pointerId !== current.pointerId) return
          finishSort(false)
        }
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          if (sortRef.current === null) return
          // The drag owns this Escape; it must not also reach the Harness.
          event.preventDefault()
          finishSort(false)
        }
        const onBlur = () => finishSort(false)
        const onVisibilityChange = () => {
          if (document.visibilityState === 'hidden') finishSort(false)
        }
        // A context menu would swallow the rest of the pointer sequence. Outside
        // a drag the browser menu stays untouched.
        const onContextMenu = (event) => {
          if (sortRef.current === null) return
          event.preventDefault()
        }
        window.addEventListener('pointermove', onPointerMove, { passive: false })
        window.addEventListener('pointerup', onPointerUp)
        window.addEventListener('pointercancel', onPointerCancel)
        window.addEventListener('keydown', onKeyDown)
        window.addEventListener('blur', onBlur)
        window.addEventListener('contextmenu', onContextMenu)
        document.addEventListener('visibilitychange', onVisibilityChange)
        return () => {
          window.removeEventListener('pointermove', onPointerMove)
          window.removeEventListener('pointerup', onPointerUp)
          window.removeEventListener('pointercancel', onPointerCancel)
          window.removeEventListener('keydown', onKeyDown)
          window.removeEventListener('blur', onBlur)
          window.removeEventListener('contextmenu', onContextMenu)
          document.removeEventListener('visibilitychange', onVisibilityChange)
          stopAutoScroll()
          // The panel can be removed mid-drag: drop the candidate and give the
          // capture back instead of leaving it on an unmounted tree.
          sortRef.current = null
          releaseCapture()
        }
      }, [])

      const sortableNodes = (kind, items, renderCard) => {
        const current = sort !== null && sort.kind === kind ? sort : null
        if (current === null) return items.map((item) => renderCard(item, false))
        const keyOf = sortKeyOf(kind)
        const others = items.filter((item) => keyOf(item) !== current.key)
        if (others.length === 0) {
          // Nothing to reorder against: a single card cannot move, so keep it on
          // screen instead of replacing it with a lone empty slot.
          return items.map((item) => renderCard(item, false))
        }
        if (current.gap === null) {
          // Outside the list: cancel the candidate but keep the original card
          // visible (dimmed) so the list does not jump.
          return items.map((item) => renderCard(item, keyOf(item) === current.key))
        }
        const slot = (slotKey) =>
          h('div', {
            key: slotKey,
            className: 'asa-sort-slot',
            style: { height: `${current.height}px` },
            title: t('panel.sortSlot'),
            'aria-label': t('panel.sortSlot'),
          })
        const gap = Math.max(0, Math.min(current.gap, others.length))
        const nodes = []
        for (let index = 0; index < others.length; index += 1) {
          if (index === gap) nodes.push(slot(`sort-slot-${kind}`))
          nodes.push(renderCard(others[index], false))
        }
        if (gap === others.length) nodes.push(slot(`sort-slot-${kind}-end`))
        return nodes
      }

      const onListScroll = (kind) => () => {
        const current = sortRef.current
        if (current === null || current.kind !== kind) return
        applyGap(current.pointerX, current.pointerY)
      }

      const saveAgent = useCallback(async () => {
        if (!agentEditor) return
        // A save started mid-drag would write a definition against an order the
        // drag is still changing: ignore it and let the gesture settle first.
        if (sortRef.current !== null) return
        setAgentError(null)
        await runExclusive(async () => {
          try {
            const payload = await postJson(API_AGENT_SAVE, agentEditor.draft)
            if (!mountedRef.current) return
            setAgentEditor(null)
            showToast(t('toast.savedAgent'))
            // The save response already carries the authoritative list; do not
            // re-read the whole state just to show the new card.
            if (Array.isArray(payload?.agents)) {
              host.patch((snapshot) => ({ ...snapshot, agents: payload.agents }))
            } else {
              await host.reload()
            }
          } catch (error) {
            if (mountedRef.current) setAgentError(describeError(error))
          }
        })
      }, [agentEditor, host, runExclusive, showToast])

      const saveSkill = useCallback(async () => {
        if (!skillEditor) return
        if (sortRef.current !== null) return
        const draft = skillEditor.draft
        const payload = {
          originalName: draft.originalName,
          name: draft.name,
          description: draft.description,
          whenToUse: draft.whenToUse,
          content: draft.content,
          scope: draft.scope,
          workspaces:
            draft.scope === 'project'
              ? draft.workspaces
                  .filter((row) => row.included)
                  .map((row) => ({
                    path: row.path,
                    mode: row.mode,
                    sessions: row.mode === 'sessions' ? row.sessions : [],
                  }))
              : [],
        }
        if (draft.scope === 'project') {
          if (payload.workspaces.length === 0) {
            setSkillError(t('error.workspace-required'))
            return
          }
          const missing = payload.workspaces.some(
            (row) => row.mode === 'sessions' && row.sessions.length === 0,
          )
          if (missing) {
            setSkillError(t('error.session-required'))
            return
          }
        }
        setSkillError(null)
        await runExclusive(async () => {
          try {
            const result = await postJson(API_SKILL_SAVE, payload)
            if (!mountedRef.current) return
            setSkillEditor(null)
            showToast(t('toast.savedSkill'))
            if (Array.isArray(result?.skills)) {
              host.patch((snapshot) => ({ ...snapshot, skills: result.skills }))
            } else {
              await host.reload()
            }
          } catch (error) {
            if (mountedRef.current) setSkillError(describeError(error))
          }
        })
      }, [host, runExclusive, showToast, skillEditor])

      const deleteAgent = useCallback(async (agent) => {
        if (sortRef.current !== null) return
        await runExclusive(async () => {
          try {
            const payload = await postJson(API_AGENT_DELETE, { id: agent.id })
            if (!mountedRef.current) return
            setConfirm(null)
            showToast(t('toast.deletedAgent'))
            if (Array.isArray(payload?.agents)) {
              host.patch((snapshot) => ({ ...snapshot, agents: payload.agents }))
            } else {
              await host.reload()
            }
          } catch (error) {
            if (mountedRef.current) showToast(describeError(error))
          }
        })
      }, [host, runExclusive, showToast])

      const deleteSkill = useCallback(async (skill) => {
        if (sortRef.current !== null) return
        await runExclusive(async () => {
          try {
            const payload = await postJson(API_SKILL_DELETE, { name: skill.name, path: skill.path })
            if (!mountedRef.current) return
            setConfirm(null)
            showToast(t('toast.deletedSkill'))
            if (Array.isArray(payload?.skills)) {
              host.patch((snapshot) => ({ ...snapshot, skills: payload.skills }))
            } else {
              await host.reload()
            }
          } catch (error) {
            if (mountedRef.current) showToast(describeError(error))
          }
        })
      }, [host, runExclusive, showToast])

      const closeItemEditors = () => {
        setAgentEditor(null)
        setSkillEditor(null)
        setConfirm(null)
        setAgentError(null)
        setSkillError(null)
      }

      const activateWorkflow = useCallback(async (id) => {
        if (sortRef.current !== null) return
        await runExclusive(async () => {
          try {
            await postJson(API_WORKFLOW_ACTIVATE, { id })
            if (!mountedRef.current) return
            closeItemEditors()
            setWorkflowDialog(null)
            setCopyPicker(null)
            // Only the active workflow's cards changed. `reload` reads the fast
            // core state and leaves the already-loaded model/session lists
            // alone; forcing `fresh` here re-read the whole session corpus.
            await host.reload()
          } catch (error) {
            if (mountedRef.current) showToast(describeError(error))
          }
        })
      }, [host, runExclusive, showToast])

      const saveWorkflow = useCallback(async () => {
        if (!workflowDialog) return
        const name = String(workflowDialog.name ?? '').trim()
        if (name === '') {
          setWorkflowError(t('workflow.errorName'))
          return
        }
        setWorkflowError(null)
        await runExclusive(async () => {
          try {
            const editing = typeof workflowDialog.id === 'string' && workflowDialog.id !== ''
            await postJson(API_WORKFLOW_SAVE, {
              ...(editing ? { id: workflowDialog.id } : { activate: true }),
              name,
              description: String(workflowDialog.description ?? ''),
              ciGate: String(workflowDialog.ciGate ?? ''),
            })
            if (!mountedRef.current) return
            setWorkflowDialog(null)
            setWorkflowError(null)
            showToast(t('workflow.saved'))
            closeItemEditors()
            await host.reload()
          } catch (error) {
            if (mountedRef.current) setWorkflowError(describeError(error))
          }
        })
      }, [host, runExclusive, showToast, workflowDialog])

      const deleteWorkflow = useCallback(async () => {
        if (!workflowDelete) return
        await runExclusive(async () => {
          try {
            await postJson(API_WORKFLOW_DELETE, { id: workflowDelete.id })
            if (!mountedRef.current) return
            setWorkflowDelete(null)
            showToast(t('workflow.deleted'))
            closeItemEditors()
            await host.reload()
          } catch (error) {
            if (mountedRef.current) showToast(describeError(error))
          }
        })
      }, [host, runExclusive, showToast, workflowDelete])

      const copyWorkflowItem = useCallback(async (targetWorkflowId) => {
        if (!copyPicker) return
        setCopyError(null)
        await runExclusive(async () => {
          try {
            const payload = await postJson(API_WORKFLOW_COPY, {
              kind: copyPicker.kind,
              sourceWorkflowId: copyPicker.sourceWorkflowId,
              targetWorkflowId,
              ...(copyPicker.kind === 'agent' ? { id: copyPicker.id } : { name: copyPicker.name }),
            })
            if (!mountedRef.current) return
            setCopyPicker(null)
            setCopyError(null)
            showToast(
              t('workflow.copied', {
                name: payload?.name ?? copyPicker.name,
                target: payload?.targetWorkflowName ?? targetWorkflowId,
              }),
            )
            await host.reload()
          } catch (error) {
            if (mountedRef.current) setCopyError(describeError(error))
          }
        })
      }, [copyPicker, host, runExclusive, showToast])

      const header = h(
        'header',
        { className: 'asa-header' },
        h(
          'div',
          { className: 'asa-header-main' },
          h('div', { className: 'asa-title' }, t('panel.title')),
          h('div', { className: 'asa-subtitle' }, t('panel.subtitle')),
        ),
        h(
          'div',
          { className: 'asa-header-actions' },
          h(
            'button',
            {
              type: 'button',
              className: 'asa-callhint',
              title: t('panel.copyHint'),
              onClick: copyCallTemplate,
            },
            h('span', { className: 'asa-callhint-label' }, t('panel.callhint')),
            h('code', { className: 'asa-mono' }, t('panel.copyTemplate')),
            icon('copy', 12),
          ),
          h(Button, {
            iconName: 'refresh',
            label: t('panel.refresh'),
            onClick: refresh,
            disabled: host.status === 'loading' || host.status === 'refreshing',
          }),
        ),
      )

      if (data === null) {
        return h(
          'div',
          { className: 'asa-page' },
          header,
          h(
            'div',
            { className: 'asa-placeholder' },
            host.status === 'error'
              ? [
                  h('div', { key: 't', className: 'asa-placeholder-title' }, t('panel.error')),
                  h('div', { key: 'h', className: 'asa-placeholder-hint' }, describeError(host.error)),
                  h(Button, { key: 'b', tone: 'primary', label: t('panel.retry'), onClick: refresh }),
                ]
              : [
                  h(Spinner, { key: 's' }),
                  h('div', { key: 't', className: 'asa-placeholder-title' }, t('panel.loading')),
                  h('div', { key: 'h', className: 'asa-placeholder-hint' }, t('panel.loadingHint')),
                ],
          ),
        )
      }

      const agents = data.agents || []
      const skills = data.skills || []
      const workflows = data.workflows || []
      const activeWorkflowId = data.activeWorkflowId || data.defaultWorkflowId || 'default'
      const defaultWorkflowId = data.defaultWorkflowId || 'default'
      const workflowBar = h(WorkflowBar, {
        workflows,
        activeId: activeWorkflowId,
        defaultId: defaultWorkflowId,
        busy: busy || sort !== null,
        onActivate: activateWorkflow,
        onNew: () => {
          if (sortRef.current !== null) return
          setWorkflowError(null)
          setWorkflowDialog({ name: '', description: '', ciGate: '' })
        },
        onEdit: (workflow) => {
          if (sortRef.current !== null) return
          setWorkflowError(null)
          setWorkflowDialog({
            id: workflow.id,
            name: workflow.name,
            description: workflow.description ?? '',
            ciGate: workflow.ciGate ?? '',
          })
        },
        onDelete: (workflow) => {
          if (sortRef.current !== null) return
          setWorkflowDelete(workflow)
        },
      })

      return h(
        'div',
        { className: 'asa-page' },
        header,
        workflowBar,
        host.status === 'error'
          ? h(
              'div',
              { className: 'asa-banner', role: 'alert' },
              describeError(host.error),
              h(Button, { tone: 'ghost', label: t('panel.retry'), onClick: refresh }),
            )
          : null,
        h(
          'div',
          { className: 'asa-body' },
          h(
            Column,
            {
              title: t('panel.agents'),
              hint: t('panel.agents.hint'),
              count: agents.length,
              onNew: () => {
                if (sortRef.current !== null) return
                setAgentError(null)
                setSkillEditor(null)
                setAgentEditor({ draft: emptyAgentDraft(), isNew: true })
              },
              editing: agentEditor !== null,
              editorTitle: agentEditor && !agentEditor.isNew ? t('agent.edit') : t('agent.new'),
              onCloseEditor: () => setAgentEditor(null),
            },
            agentEditor
              ? h(AgentEditor, {
                  data,
                  listsStatus: host.listsStatus,
                  draft: agentEditor.draft,
                  onChange: (draft) => setAgentEditor({ ...agentEditor, draft }),
                  onSave: saveAgent,
                  onCancel: () => setAgentEditor(null),
                  busy,
                  error: agentError,
                })
              : h(
                  'div',
                  {
                    className: 'asa-list',
                    ref: (node) => {
                      listRefs.current.agent = node
                    },
                    onScroll: onListScroll('agent'),
                  },
                  agents.length === 0
                    ? h(
                        'div',
                        { className: 'asa-empty' },
                        h('div', { className: 'asa-empty-title' }, t('panel.empty.agents')),
                        h('div', { className: 'asa-empty-hint' }, t('panel.empty.agentsHint')),
                        h(Button, {
                          tone: 'primary',
                          iconName: 'plus',
                          label: t('action.new'),
                          onClick: () => {
                            if (sortRef.current !== null) return
                            setAgentEditor({ draft: emptyAgentDraft(), isNew: true })
                          },
                        }),
                      )
                    : sortableNodes('agent', agents, (agent, active) =>
                        h(AgentCard, {
                          key: agent.id,
                          agent,
                          data,
                          busy,
                          onCopy: () => {
                            if (sortRef.current !== null) return
                            setCopyError(null)
                            setCopyPicker({
                              kind: 'agent',
                              id: agent.id,
                              name: agent.name,
                              sourceWorkflowId: activeWorkflowId,
                            })
                          },
                          confirm: confirm?.kind === 'agent' && confirm.id === agent.id,
                          onEdit: () => {
                            if (sortRef.current !== null) return
                            setAgentError(null)
                            setAgentEditor({ draft: agentDraftOf(agent), isNew: false })
                          },
                          onDelete: () => {
                            if (sortRef.current !== null) return
                            setConfirm({ kind: 'agent', id: agent.id })
                          },
                          onConfirm: () => deleteAgent(agent),
                          onCancelConfirm: () => setConfirm(null),
                          sortable: {
                            active,
                            disabled: busy,
                            onHandleDown: (event) => beginSort('agent', agent.id, event),
                          },
                        }),
                      ),
                ),
          ),
          h(
            Column,
            {
              title: t('panel.skills'),
              hint: t('panel.skills.hint'),
              count: skills.length,
              onNew: () => {
                if (sortRef.current !== null) return
                setSkillError(null)
                setAgentEditor(null)
                setSkillEditor({ draft: skillDraftOf(undefined, data), isNew: true })
              },
              editing: skillEditor !== null,
              editorTitle: skillEditor && !skillEditor.isNew ? t('skill.edit') : t('skill.new'),
              onCloseEditor: () => setSkillEditor(null),
            },
            skillEditor
              ? h(SkillEditor, {
                  data,
                  listsStatus: host.listsStatus,
                  draft: skillEditor.draft,
                  onChange: (draft) => setSkillEditor({ ...skillEditor, draft }),
                  onSave: saveSkill,
                  onCancel: () => setSkillEditor(null),
                  busy,
                  error: skillError,
                })
              : h(
                  'div',
                  {
                    className: 'asa-list',
                    ref: (node) => {
                      listRefs.current.skill = node
                    },
                    onScroll: onListScroll('skill'),
                  },
                  skills.length === 0
                    ? h(
                        'div',
                        { className: 'asa-empty' },
                        h('div', { className: 'asa-empty-title' }, t('panel.empty.skills')),
                        h('div', { className: 'asa-empty-hint' }, t('panel.empty.skillsHint')),
                        h(Button, {
                          tone: 'primary',
                          iconName: 'plus',
                          label: t('action.new'),
                          onClick: () => {
                            if (sortRef.current !== null) return
                            setSkillEditor({ draft: skillDraftOf(undefined, data), isNew: true })
                          },
                        }),
                      )
                    : sortableNodes('skill', skills, (skill, active) =>
                        h(SkillCard, {
                          key: skill.path || skill.name,
                          skill,
                          data,
                          busy,
                          onCopy: () => {
                            if (sortRef.current !== null) return
                            setCopyError(null)
                            setCopyPicker({
                              kind: 'skill',
                              name: skill.name,
                              sourceWorkflowId: activeWorkflowId,
                            })
                          },
                          confirm: confirm?.kind === 'skill' && confirm.name === skill.name,
                          onEdit: () => {
                            if (sortRef.current !== null) return
                            setSkillError(null)
                            setSkillEditor({ draft: skillDraftOf(skill, data), isNew: false })
                          },
                          onDelete: () => {
                            if (sortRef.current !== null) return
                            setConfirm({ kind: 'skill', name: skill.name })
                          },
                          onConfirm: () => deleteSkill(skill),
                          onCancelConfirm: () => setConfirm(null),
                          sortable: {
                            active,
                            disabled: busy,
                            onHandleDown: (event) => beginSort('skill', skill.name, event),
                          },
                        }),
                      ),
                ),
          ),
        ),
        data.paths
          ? h(
              'footer',
              { className: 'asa-footer' },
              h('span', null, `${t('panel.host')} · ${shortPath(data.paths.store, 52)}`),
              h('span', { className: 'asa-footer-dot' }, '·'),
              h('span', null, `${t('panel.globalRoot')} · ${shortPath(data.paths.globalSkills, 52)}`),
            )
          : null,
        workflowDialog
          ? h(WorkflowDialog, {
              dialog: workflowDialog,
              busy,
              error: workflowError,
              onChange: (dialog) => setWorkflowDialog(dialog),
              onSave: saveWorkflow,
              onCancel: () => {
                setWorkflowDialog(null)
                setWorkflowError(null)
              },
            })
          : null,
        workflowDelete
          ? h(ConfirmModal, {
              title: t('workflow.deleteTitle'),
              message: t('workflow.deleteConfirm', { name: workflowDelete.name }),
              confirmLabel: t('workflow.deleteConfirmLabel'),
              busy,
              onConfirm: deleteWorkflow,
              onCancel: () => setWorkflowDelete(null),
            })
          : null,
        copyPicker
          ? h(CopyDialog, {
              picker: copyPicker,
              workflows,
              busy,
              error: copyError,
              onPick: copyWorkflowItem,
              onClose: () => {
                setCopyPicker(null)
                setCopyError(null)
              },
            })
          : null,
        toast ? h('div', { className: 'asa-toast', role: 'status' }, toast) : null,
      )
    }

    /* ----------------------------------------------------------------- style */

    const CSS = `
.asa-page { position:relative; display:flex; flex-direction:column; height:100%; min-height:0; overflow:hidden;
  background:var(--dsw-alias-bg-base,#fff); color:var(--dsw-alias-label-primary,#1b1b1f); font-family:inherit; font-size:13px; }
.asa-header { flex:none; display:flex; align-items:flex-start; gap:12px; padding:14px 18px 12px;
  border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-layer-1,#f6f6f8); }
.asa-header-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
.asa-title { font-size:15px; font-weight:600; letter-spacing:.01em; }
.asa-subtitle { font-size:12px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-header-actions { display:flex; align-items:center; gap:8px; flex:none; }
.asa-callhint { display:inline-flex; align-items:center; gap:7px; height:30px; padding:0 10px; max-width:420px;
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); border-radius:8px; background:var(--dsw-alias-bg-base,#fff);
  color:var(--dsw-alias-label-secondary,#6b6b76); font:inherit; font-size:11px; cursor:pointer; overflow:hidden; }
.asa-callhint:hover { border-color:var(--dsw-alias-border-l2,#c9c9d2); }
.asa-callhint code { color:var(--dsw-alias-label-primary,#1b1b1f); font-size:11px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.asa-callhint-label { flex:none; }
.asa-banner { flex:none; display:flex; align-items:center; gap:10px; padding:8px 18px;
  background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-state-error-primary,#c0392b); font-size:12px; }
.asa-workflows { flex:none; display:flex; flex-direction:column; gap:8px; padding:10px 18px 12px;
  border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-base,#fff); }
.asa-workflows-head { display:flex; align-items:center; gap:10px; min-width:0; }
.asa-workflows-title { font-size:12px; font-weight:600; flex:none; }
.asa-workflows-hint { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); overflow:hidden;
  text-overflow:ellipsis; white-space:nowrap; }
.asa-workflow-list { display:flex; gap:8px; overflow-x:auto; padding:1px 1px 3px; }
.asa-workflow { flex:none; display:flex; align-items:stretch; gap:2px; min-width:180px; max-width:300px;
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); border-radius:10px; background:var(--dsw-alias-bg-layer-1,#f6f6f8); }
.asa-workflow-active { border-color:var(--dsw-alias-brand-primary,#4f6ef7);
  box-shadow:0 0 0 1px var(--dsw-alias-brand-primary,#4f6ef7) inset;
  background:var(--dsw-alias-bg-base,#fff); }
.asa-workflow-main { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; text-align:left;
  border:0; background:transparent; color:inherit; padding:8px 10px; cursor:pointer; font:inherit; }
.asa-workflow-main:hover { background:var(--dsw-alias-bg-layer-2,#ececf1); border-radius:9px 0 0 9px; }
.asa-workflow-main:disabled { cursor:default; opacity:.72; }
.asa-workflow-name-row { display:flex; align-items:center; gap:6px; min-width:0; }
.asa-workflow-name { font-size:12.5px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-workflow-desc { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); overflow:hidden;
  text-overflow:ellipsis; white-space:nowrap; }
.asa-workflow-counts { font-size:10.5px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-workflow-actions { display:flex; flex-direction:column; justify-content:center; gap:2px; padding:2px 4px 2px 0; }
.asa-modal-backdrop { position:fixed; inset:0; z-index:1000; display:flex; align-items:center; justify-content:center;
  padding:24px; background:rgba(15,15,22,.42); }
.asa-modal { width:min(460px,100%); max-height:min(82vh,760px); overflow:auto; display:flex; flex-direction:column;
  gap:10px; padding:16px; border-radius:14px; background:var(--dsw-alias-bg-base,#fff);
  color:var(--dsw-alias-label-primary,#1b1b1f); box-shadow:0 18px 48px rgba(0,0,0,.28); }
.asa-modal-head { display:flex; align-items:center; gap:8px; }
.asa-modal-title { flex:1; font-size:14px; font-weight:600; }
.asa-modal-hint { font-size:11.5px; line-height:1.55; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-modal-body { display:flex; flex-direction:column; gap:10px; }
.asa-modal-message { font-size:12.5px; line-height:1.65; }
.asa-modal-actions { display:flex; justify-content:flex-end; gap:8px; margin-top:4px; }
.asa-copy-subject { font-size:12.5px; font-weight:600; }
.asa-copy-label { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-copy-list { display:flex; flex-direction:column; gap:6px; }
.asa-copy-target { display:flex; flex-direction:column; align-items:flex-start; gap:3px; padding:9px 10px;
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); border-radius:10px;
  background:var(--dsw-alias-bg-layer-1,#f6f6f8); color:inherit; cursor:pointer; font:inherit; text-align:left; }
.asa-copy-target:hover { border-color:var(--dsw-alias-brand-primary,#4f6ef7); background:var(--dsw-alias-bg-base,#fff); }
.asa-copy-target:disabled { opacity:.6; cursor:default; }
.asa-copy-target-name { display:flex; align-items:center; gap:6px; font-size:12.5px; font-weight:600; }
.asa-copy-target-meta { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-copy-empty { font-size:12px; line-height:1.6; color:var(--dsw-alias-label-secondary,#6b6b76); padding:6px 0; }
.asa-body { flex:1; min-height:0; display:grid; grid-template-columns:minmax(0,1fr) minmax(0,1fr); gap:14px;
  padding:14px 18px; overflow:hidden; }
.asa-col { display:flex; flex-direction:column; min-height:0; overflow:hidden; border-radius:12px;
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-layer-1,#f6f6f8); }
.asa-col-head { flex:none; display:flex; align-items:center; gap:8px; padding:9px 11px;
  border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-layer-1,#f6f6f8); }
.asa-col-head-main { flex:1; min-width:0; display:flex; align-items:center; gap:8px; }
.asa-col-title { font-size:13px; font-weight:600; white-space:nowrap; }
.asa-col-count { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-col-hint { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-list { flex:1; min-height:0; overflow:auto; padding:10px; display:flex; flex-direction:column; gap:9px; }
.asa-form { flex:1; min-height:0; overflow:auto; padding:12px; display:flex; flex-direction:column; gap:14px; }
.asa-form-section { display:flex; flex-direction:column; gap:10px; padding-bottom:12px;
  border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); }
.asa-form-section:last-of-type { border-bottom:none; padding-bottom:2px; }
.asa-form-error { padding:8px 10px; border-radius:8px; font-size:12px; line-height:1.5;
  color:var(--dsw-alias-state-error-primary,#c0392b); border:1px solid var(--dsw-alias-state-error-primary,#c0392b);
  background:var(--dsw-alias-bg-base,#fff); }
.asa-form-actions { display:flex; gap:8px; padding-top:2px; }
.asa-field { display:flex; flex-direction:column; gap:5px; }
.asa-field-head { display:flex; align-items:baseline; gap:8px; min-width:0; }
.asa-field-label { font-size:12px; font-weight:600; flex:none; }
.asa-field-hint { font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76); overflow:hidden; text-overflow:ellipsis; }
.asa-req { color:var(--dsw-alias-state-error-primary,#c0392b); }
.asa-input { width:100%; box-sizing:border-box; padding:6px 9px; border-radius:8px; font:inherit; font-size:12.5px;
  color:var(--dsw-alias-label-primary,#1b1b1f); background:var(--dsw-alias-bg-base,#fff);
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); }
.asa-input:focus { outline:none; border-color:var(--dsw-alias-brand-primary,#3b6ef5); }
.asa-input:disabled { opacity:.55; cursor:not-allowed; }
.asa-input-num { width:88px; }
.asa-textarea { resize:vertical; min-height:52px; line-height:1.55; }
.asa-select { appearance:auto; cursor:pointer; }
.asa-mono { font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace; }
.asa-btn { display:inline-flex; align-items:center; justify-content:center; gap:5px; height:28px; padding:0 10px;
  border-radius:8px; border:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-base,#fff);
  color:var(--dsw-alias-label-primary,#1b1b1f); font:inherit; font-size:12px; cursor:pointer; white-space:nowrap; flex:none; }
.asa-btn:hover:not(:disabled) { border-color:var(--dsw-alias-border-l2,#c9c9d2); }
.asa-btn:disabled { opacity:.55; cursor:not-allowed; }
.asa-btn-wide { flex:1; }
.asa-btn[data-tone="primary"] { background:var(--dsw-alias-brand-primary,#3b6ef5);
  border-color:var(--dsw-alias-brand-primary,#3b6ef5);
  /* The dark theme's brand accent is near-white, so the label must be the
     inverted surface colour rather than a hard-coded white. */
  color:var(--dsw-alias-bg-base,#fff); font-weight:600; }
.asa-btn[data-tone="primary"]:hover:not(:disabled) { filter:brightness(1.06); }
.asa-btn[data-tone="danger"] { color:var(--dsw-alias-state-error-primary,#c0392b);
  border-color:var(--dsw-alias-state-error-primary,#c0392b); background:transparent; }
.asa-btn[data-tone="ghost"] { background:transparent; border-color:transparent; color:var(--dsw-alias-label-secondary,#6b6b76); height:24px; padding:0 6px; }
.asa-icon-btn { display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; padding:0;
  border-radius:7px; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary,#6b6b76);
  cursor:pointer; flex:none; }
.asa-icon-btn:hover:not(:disabled) { background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-primary,#1b1b1f); }
.asa-icon-btn[data-tone="danger"]:hover:not(:disabled) { color:var(--dsw-alias-state-error-primary,#c0392b); }
.asa-icon-btn:disabled { opacity:.5; cursor:not-allowed; }
.asa-badge { display:inline-flex; align-items:center; gap:4px; height:18px; padding:0 7px; border-radius:999px;
  font-size:10.5px; color:var(--dsw-alias-label-secondary,#6b6b76); background:var(--dsw-alias-bg-layer-2,#ececf1);
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); white-space:nowrap; }
.asa-badge[data-tone="brand"] { color:var(--dsw-alias-brand-primary,#3b6ef5); border-color:currentColor; background:transparent; }
.asa-card { display:flex; flex-direction:column; gap:6px; padding:10px 11px; border-radius:10px;
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-base,#fff); }
.asa-card:hover { border-color:var(--dsw-alias-border-l2,#c9c9d2); }
.asa-sort-handle { display:inline-flex; align-items:center; justify-content:center; width:18px; height:22px;
  margin-left:-6px; flex:none; padding:0; border:none; background:none; border-radius:5px;
  color:var(--dsw-alias-label-secondary); cursor:grab; opacity:.6; touch-action:none; }
.asa-sort-handle:hover { opacity:1; background:var(--dsw-alias-bg-layer-2); }
.asa-sort-handle:active { cursor:grabbing; }
.asa-sort-handle:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:1px; }
.asa-sort-handle:disabled { cursor:default; opacity:.35; }
.asa-sort-handle:disabled:hover { background:none; }
.asa-sort-slot { flex:none; border:1px dashed var(--dsw-alias-brand-primary); border-radius:10px;
  background:var(--dsw-alias-bg-layer-2); opacity:.7; }
.asa-card[data-sort-active="true"] { opacity:.45; border-style:dashed; }
.asa-card[data-sort-active="true"] > * { pointer-events:none; }
.asa-card-head { display:flex; align-items:center; gap:6px; min-width:0; }
.asa-card-title { font-size:13px; font-weight:600; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-card-sub { font-size:11.5px; color:var(--dsw-alias-label-secondary,#6b6b76); overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-card-spacer { flex:1; min-width:4px; }
.asa-card-badges { display:flex; flex-wrap:wrap; gap:5px; }
.asa-card-desc { font-size:12px; line-height:1.5; color:var(--dsw-alias-label-secondary,#6b6b76);
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.asa-card-meta { font-size:11.5px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-card-foot { display:flex; align-items:center; gap:8px; min-width:0; }
.asa-path { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:60%; }
.asa-chips { display:flex; flex-wrap:wrap; gap:4px; }
.asa-chip { display:inline-flex; align-items:center; height:18px; padding:0 6px; border-radius:6px; font-size:10.5px;
  background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-secondary,#6b6b76);
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
.asa-chip[data-tone="warn"] { color:var(--dsw-alias-state-warn-primary,#a4760c); }
.asa-dim { font-size:11.5px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-warn { font-size:11.5px; color:var(--dsw-alias-state-warn-primary,#a4760c); }
.asa-check { display:flex; align-items:flex-start; gap:7px; padding:4px 6px; border-radius:7px; cursor:pointer; min-width:0; }
.asa-check:hover { background:var(--dsw-alias-bg-layer-2,#ececf1); }
.asa-check input { margin:1px 0 0; flex:none; accent-color:var(--dsw-alias-brand-primary,#3b6ef5); }
.asa-check-body { display:flex; flex-direction:column; gap:1px; min-width:0; }
.asa-check-label { font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-check-detail { font-size:10.5px; color:var(--dsw-alias-label-secondary,#6b6b76); overflow:hidden;
  text-overflow:ellipsis; white-space:nowrap; }
.asa-seg { display:flex; gap:6px; }
.asa-seg-btn { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; text-align:left; padding:7px 9px;
  border-radius:8px; border:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:var(--dsw-alias-bg-base,#fff);
  color:inherit; font:inherit; cursor:pointer; }
.asa-seg-btn:hover { border-color:var(--dsw-alias-border-l2,#c9c9d2); }
.asa-seg-btn[data-active="true"] { border-color:var(--dsw-alias-brand-primary,#3b6ef5); background:var(--dsw-alias-bg-layer-2,#ececf1); }
.asa-seg-title { font-size:12px; font-weight:600; }
.asa-seg-hint { font-size:10.5px; line-height:1.4; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-multi { border:1px solid var(--dsw-alias-border-l1,#e4e4ea); border-radius:8px; background:var(--dsw-alias-bg-base,#fff); overflow:hidden; }
.asa-multi-head { display:flex; align-items:center; gap:6px; padding:5px 6px; border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); }
.asa-multi-head .asa-input { flex:1; }
.asa-multi-list { max-height:140px; overflow:auto; padding:3px; }
.asa-multi-tall { max-height:190px; }
.asa-multi-sessions { margin-top:6px; }
.asa-ws { display:flex; flex-direction:column; gap:6px; }
.asa-ws-row { border:1px solid var(--dsw-alias-border-l1,#e4e4ea); border-radius:9px; background:var(--dsw-alias-bg-base,#fff); overflow:hidden; }
.asa-ws-row[data-included="true"] { border-color:var(--dsw-alias-border-l2,#c9c9d2); }
.asa-ws-head { display:flex; align-items:flex-start; gap:6px; padding:6px 8px; }
.asa-ws-head .asa-check { flex:1; }
.asa-ws-tools { display:flex; align-items:center; gap:4px; flex:none; padding-top:2px; }
.asa-ws-count { white-space:nowrap; }
.asa-ws-body { padding:2px 8px 9px; display:flex; flex-direction:column; gap:6px; }
.asa-targets { display:flex; flex-direction:column; gap:4px; }
.asa-target { display:block; padding:4px 7px; border-radius:6px; font-size:10.5px;
  background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-secondary,#6b6b76);
  overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-disclosure { display:inline-flex; align-items:center; gap:6px; padding:0; border:none; background:transparent;
  color:var(--dsw-alias-label-secondary,#6b6b76); font:inherit; font-size:12px; cursor:pointer; align-self:flex-start; }
.asa-disclosure-mark { display:inline-flex; transition:transform .15s ease; }
.asa-disclosure-mark.asa-open { transform:rotate(90deg); }
.asa-empty { display:flex; flex-direction:column; align-items:flex-start; gap:8px; padding:16px 12px; border-radius:10px;
  border:1px dashed var(--dsw-alias-border-l2,#c9c9d2); background:var(--dsw-alias-bg-base,#fff); }
.asa-empty-title { font-size:13px; font-weight:600; }
.asa-empty-hint { font-size:12px; line-height:1.55; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-placeholder { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px;
  padding:40px 24px; text-align:center; }
.asa-placeholder-title { font-size:14px; font-weight:600; }
.asa-placeholder-hint { font-size:12px; max-width:520px; line-height:1.6; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-footer { flex:none; display:flex; align-items:center; gap:8px; padding:7px 18px;
  font-size:10.5px; color:var(--dsw-alias-label-secondary,#6b6b76); border-top:1px solid var(--dsw-alias-border-l1,#e4e4ea);
  overflow:hidden; white-space:nowrap; }
.asa-footer-dot { opacity:.5; }
.asa-toast { position:absolute; left:50%; bottom:20px; transform:translateX(-50%); padding:8px 14px; border-radius:999px;
  font-size:12px; background:var(--dsw-alias-bg-overlay,#1b1b1f); color:var(--dsw-alias-bg-base,#fff);
  border:1px solid var(--dsw-alias-border-l2,#c9c9d2); box-shadow:0 6px 18px rgba(0,0,0,.18); z-index:5; }
.asa-spinner { width:18px; height:18px; border-radius:50%; border:2px solid var(--dsw-alias-border-l2,#c9c9d2);
  border-top-color:var(--dsw-alias-brand-primary,#3b6ef5); animation:asa-spin .8s linear infinite; }
@keyframes asa-spin { to { transform:rotate(360deg); } }
.asa-team-button { display:inline-flex; align-items:center; gap:6px; height:28px; padding:0 9px; margin-right:2px;
  border-radius:8px; border:1px solid transparent; background:transparent; color:var(--dsw-alias-label-secondary,#6b6b76);
  font:inherit; font-size:12px; cursor:pointer; white-space:nowrap; flex:none; -webkit-app-region:no-drag; }
.asa-team-button:hover { background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-primary,#1b1b1f); }
.asa-team-button[aria-expanded="true"] { background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-primary,#1b1b1f); }
.asa-team-button-label { line-height:1; }
.asa-team-panel { position:fixed; z-index:80; display:flex; flex-direction:column; overflow:hidden;
  border:1px solid var(--dsw-alias-border-l1,#e4e4ea); border-radius:12px;
  background:var(--dsw-specific-menu,var(--dsw-menu-surface-fill,#303136a3));
  backdrop-filter:var(--dsw-menu-backdrop-filter); -webkit-backdrop-filter:var(--dsw-menu-backdrop-filter);
  color:var(--dsw-alias-label-primary,#1b1b1f); box-shadow:0 12px 32px rgba(0,0,0,.28); -webkit-app-region:no-drag; }
.asa-team-dialog { margin:0; inset:auto; padding:0; max-width:calc(100vw - 24px); }
.asa-team-dialog:not([open]) { display:none; }
.asa-team-dialog::backdrop { background:transparent; }
.asa-team-panel:focus { outline:none; }
.asa-team-head { flex:none; display:flex; align-items:center; gap:7px; padding:9px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); background:transparent; }
.asa-team-head-icon { display:inline-flex; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-team-head-title { font-size:13px; font-weight:600; white-space:nowrap; }
.asa-team-summary { flex:1; min-width:0; font-size:11px; color:var(--dsw-alias-label-secondary,#6b6b76);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.asa-team-body { flex:1; min-height:0; overflow-y:auto; overscroll-behavior:contain; padding:8px 8px 10px; }
.asa-team-state { display:flex; flex-direction:column; align-items:flex-start; gap:8px; padding:14px 8px;
  font-size:12px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-team-error { color:var(--dsw-alias-state-error-primary,#c0392b); }
.asa-team-error-title { font-weight:600; }
.asa-team-error-detail { font-size:11px; word-break:break-word; }
.asa-team-error-inline { margin-top:8px; padding:6px 8px; font-size:11px; }
.asa-team-tree-wrap { min-height:0; }
.asa-team-root-row { display:flex; align-items:center; gap:7px; padding:6px 7px; margin-bottom:4px;
  border-bottom:1px solid var(--dsw-alias-border-l1,#e4e4ea); }
.asa-team-root-mark { display:inline-flex; color:var(--dsw-alias-brand-primary,#3b6ef5); }
.asa-team-root-name { font-weight:600; }
.asa-team-tree { list-style:none; margin:0 0 0 6px; padding:0 0 0 12px;
  border-left:1px solid var(--dsw-alias-border-l2,#c9c9d2); }
.asa-team-branch { list-style:none; margin:0; padding:0 0 0 14px;
  border-left:1px solid var(--dsw-alias-border-l2,#c9c9d2); }
.asa-team-node { position:relative; padding-left:12px; }
.asa-team-node::before { content:''; position:absolute; left:0; top:15px; width:11px;
  border-top:1px solid var(--dsw-alias-border-l2,#c9c9d2); }
.asa-team-row { display:flex; align-items:center; gap:6px; min-width:0; padding:4px 6px; border-radius:6px; }
.asa-team-row:hover { background:var(--dsw-alias-bg-layer-2,#ececf1); }
.asa-team-row[data-current="true"] { background:var(--dsw-alias-bg-layer-2,#ececf1); }
.asa-team-open { display:flex; align-items:center; gap:6px; flex:1; min-width:0; padding:0; margin:0;
  border:none; background:none; color:inherit; font:inherit; text-align:left; cursor:pointer; }
.asa-team-open-static { cursor:default; }
.asa-team-open:focus-visible { outline:2px solid var(--dsw-alias-brand-primary,#3b6ef5); outline-offset:2px; border-radius:4px; }
.asa-team-toggle { display:inline-flex; align-items:center; justify-content:center; width:16px; height:16px;
  flex:none; padding:0; border:none; border-radius:4px; background:none;
  color:var(--dsw-alias-label-secondary,#6b6b76); cursor:pointer; -webkit-app-region:no-drag; }
.asa-team-toggle:hover { background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-primary,#1b1b1f); }
.asa-team-toggle svg { transition:transform .12s ease; }
.asa-team-toggle[aria-expanded="true"] svg { transform:rotate(90deg); }
.asa-team-toggle-empty { visibility:hidden; }
.asa-team-branch-loading, .asa-team-branch-empty, .asa-team-branch-error {
  margin:0 0 2px 22px; font-size:10.5px; line-height:1.5; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-team-branch-error { color:var(--dsw-alias-state-error-primary,#c0392b); }
.asa-team-dot { flex:none; width:7px; height:7px; border-radius:50%; }
.asa-team-dot-running { background:var(--dsw-alias-state-success-primary,#2e8b57); }
.asa-team-dot-done { background:transparent; box-sizing:border-box;
  border:1.5px solid var(--dsw-alias-state-success-primary,#2e8b57); }
.asa-team-dot-idle { background:var(--dsw-alias-state-idle-primary,#8a8a95); }
.asa-team-name { font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.asa-team-current { flex:none; padding:0 5px; border-radius:999px; border:1px solid var(--dsw-alias-brand-primary,#3b6ef5);
  color:var(--dsw-alias-brand-primary,#3b6ef5); font-size:10px; line-height:16px; }
.asa-team-meta { margin-left:auto; font-size:10.5px; color:var(--dsw-alias-label-secondary,#6b6b76);
  white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:62%; font-variant-numeric:tabular-nums; }
.asa-team-warn { color:var(--dsw-alias-state-warn-primary,#a4760c); }
.asa-team-count { flex:none; min-width:16px; height:16px; padding:0 4px; border-radius:999px;
  background:var(--dsw-alias-bg-layer-2,#ececf1); color:var(--dsw-alias-label-secondary,#6b6b76);
  font-size:10px; line-height:16px; text-align:center; }
.asa-team-empty { padding:14px 8px; font-size:12px; color:var(--dsw-alias-label-secondary,#6b6b76); }
.asa-team-truncated { margin-top:8px; font-size:10.5px; color:var(--dsw-alias-state-warn-primary,#a4760c); }
@media (max-width: 720px) {
  .asa-team-panel { right:8px !important; }
}
@media (max-width: 860px) {
  .asa-body { grid-template-columns:minmax(0,1fr); grid-template-rows:minmax(0,1fr) minmax(0,1fr); overflow:auto; }
  .asa-col { min-height:320px; }
  .asa-callhint { display:none; }
}
`

    /* ------------------------------------------------------------------ apply */

    return {
      inject: ['slots', 'uiWorkspace'],
      apply(ctx) {
        const disposers = []
        try {
          const uiWorkspace = ctx.uiWorkspace ?? ctx.get('uiWorkspace', false)
          if (uiWorkspace && typeof uiWorkspace.openSession === 'function') {
            teamOpenSession = (target) => {
              try {
                uiWorkspace.openSession(target)
                return true
              } catch {
                return false
              }
            }
          }
        } catch {
          /* the optional navigation service is absent */
        }
        const locale = (() => {
          try {
            return ctx.get('locale', false)
          } catch {
            return undefined
          }
        })()
        if (locale && typeof locale.register === 'function') {
          ctx.effect(() => {
            try {
              return locale.register(NS, { zh: ZH, en: EN })
            } catch {
              return () => {}
            }
          })
          try {
            const bound = locale.bind ? locale.bind(NS) : undefined
            if (typeof bound === 'function') translate = makeTranslator({ translate: bound })
            else translate = makeTranslator(undefined)
          } catch {
            translate = makeTranslator(undefined)
          }
        }

        ctx.effect(() => {
          const style = document.createElement('style')
          style.dataset.plugin = NS
          style.textContent = CSS
          document.head.appendChild(style)
          return () => style.remove()
        })

        disposers.push(
          ctx.slots.inject('sidebar.panellist', () =>
            ctx.slots.register(
              {
                name: 'sidebar.panellist',
                id: PANEL_ID,
                order: 6,
                label: () => t('panel.title'),
              },
              PanelIcon,
            ),
          ),
        )
        disposers.push(
          ctx.slots.inject('main', () =>
            ctx.slots.register(
              {
                name: 'main',
                key: PANEL_ID,
              },
              PageEntry,
            ),
          ),
        )
        disposers.push(
          ctx.slots.inject('conversation.session.header.utilities', () =>
            ctx.slots.register(
              {
                name: 'conversation.session.header.utilities',
                id: 'agent-team',
                order: 50,
                label: () => t('team.button'),
              },
              AgentTeamButton,
            ),
          ),
        )

        ctx.effect(() => () => {
          for (const dispose of disposers.splice(0)) {
            try {
              dispose()
            } catch {
              /* ignore */
            }
          }
        })
      },
    }
  },
})
