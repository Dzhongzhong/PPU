/* PPU 交互式命令生成器：仅在浏览器本地运行，不上传项目名或环境名。 */
(() => {
  'use strict';
  const root = document.querySelector('#ppu-guide');
  if (!root) return;

  const projectInput = root.querySelector('#ppu-project-name');
  const envInput = root.querySelector('#ppu-env-name');
  const projectError = root.querySelector('#ppu-project-error');
  const envError = root.querySelector('#ppu-env-error');
  const feedback = root.querySelector('#ppu-feedback');
  const warnings = root.querySelector('#ppu-relocation-warning');
  const resetButton = root.querySelector('#ppu-reset');
  const buttons = [...root.querySelectorAll('[data-copy]')];
  const pattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
  const maxLength = 64;
  let currentCommands = {};
  let currentContext = {};
  let dirty = false;

  const dirError = (value, label) => {
    if (!value) return `${label}不能为空。`;
    if (value.length > maxLength) return `${label}不能超过 ${maxLength} 个字符。`;
    if (!pattern.test(value)) return '只能包含英文字母、数字、下划线和短横线，且必须以字母或数字开头。';
    return '';
  };

  const depsOf = node => (node.dataset.depends || 'project,env')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  const interpolate = (value, context) => value.replace(
    /\{(project|envName|dir|env|backup|backupName|newbackup|newBackupName|backupWin|code)\}/g,
    (_, name) => context[name] || ''
  );

  function commandsFor(project, envName) {
    const dir = `/workspace/${project}`;
    const env = `${dir}/envs/${envName}`;
    const backupName = `${envName}_env.tar.gz`;
    const newBackupName = `${envName}_env_new.tar.gz`;
    const backup = `${dir}/${backupName}`;
    const newbackup = `${dir}/${newBackupName}`;
    const backupWin = `D:\\PPU_Backup\\${backupName}`;
    const code = `${dir}/VisDiff`;
    const context = { project, envName, dir, env, backup, backupName, newbackup, newBackupName, backupWin, code };

    const commands = {
      init: `export PROJECT_NAME="${project}"\nexport PROJECT_DIR="/workspace/\${PROJECT_NAME}"\nexport ENV_NAME="${envName}"\nexport ENV_DIR="\${PROJECT_DIR}/envs/\${ENV_NAME}"\nprintf '项目目录：%s\\n环境目录：%s\\n' "\${PROJECT_DIR}" "\${ENV_DIR}"`,
      prompt: `read -rp "请输入项目文件夹名（例如 SR）: " PROJECT_NAME\nread -rp "请输入 Python 环境名（例如 visdiff）: " ENV_NAME\nif [[ "$PROJECT_NAME" =~ ^[A-Za-z0-9][A-Za-z0-9_-]*$ && "$ENV_NAME" =~ ^[A-Za-z0-9][A-Za-z0-9_-]*$ ]]; then\n  export PROJECT_DIR="/workspace/$PROJECT_NAME"\n  export ENV_DIR="$PROJECT_DIR/envs/$ENV_NAME"\n  printf '项目目录：%s\\n环境目录：%s\\n' "$PROJECT_DIR" "$ENV_DIR"\nelse\n  unset PROJECT_DIR ENV_DIR\n  echo '名称不合法：请使用字母、数字、下划线或短横线。'\nfi`,
      mkdir: `mkdir -p "${dir}/envs"`,
      uploadcheck: `ls -lh "${backup}"`,
      unpack: `tar -xzpf "${backup}" -C "${dir}/envs/"`,
      activate: `source "${env}/bin/activate"`,
      verify: `command -v python\npython --version\nprintf 'VIRTUAL_ENV=%s\\n' "\${VIRTUAL_ENV:-未设置}"\npython -c 'import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.device_count())'`,
      quickVerify: `python --version && python -c 'import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.device_count())'`,
      cd: `cd "${code}"`,
      backupnew: `tar -czpf "${newbackup}" -C "${dir}/envs" "${envName}"`,
      deactivate: `deactivate`,
      piplist: `python -m pip list`,
      whichpython: `command -v python`,
      ppustatus: `ppu-smi`,
      ppumonitor: `watch -n 1 ppu-smi`,
      diagnosis: `# 检查 activate 是否记录了旧的绝对路径\ngrep -n '^VIRTUAL_ENV=' "${env}/bin/activate"\n# 检查 pip 脚本第一行的解释器路径\nhead -n 1 "${env}/bin/pip"\n# 激活后检查真实状态\nsource "${env}/bin/activate"\nprintf 'VIRTUAL_ENV=%s\\n' "\${VIRTUAL_ENV:-未设置}"\ncommand -v python`,
      tree: `${dir}/\n├── ${backupName}         # 上传的环境备份\n├── envs/\n│   └── ${envName}/             # 恢复后的 Python 环境\n│       ├── bin/\n│       ├── lib/\n│       └── pyvenv.cfg\n└── VisDiff/                 # 实验项目代码（需另行上传）`,
      expected: `${env}/bin/python\nPython 3.10.13\n2.4.0 True 2`,
    };

    commands.full = [
      `# 请先通过 MobaXterm 上传 ${backupName}；然后执行：`,
      `mkdir -p "${dir}/envs" && \\`,
      `ls -lh "${backup}" && \\`,
      `tar -xzpf "${backup}" -C "${dir}/envs/" && \\`,
      `source "${env}/bin/activate" && \\`,
      `printf 'VIRTUAL_ENV=%s\\n' "\${VIRTUAL_ENV:-未设置}" && \\`,
      `command -v python && python --version && \\`,
      `python -c 'import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.device_count())'`,
    ].join('\n');

    commands.all = [
      '# 第 1 步：在 PPU 服务器上设置当前项目目录与环境目录',
      commands.init,
      '',
      '# 第 2 步：创建目录（完成后在 MobaXterm 上传备份文件）',
      commands.mkdir,
      '',
      '# 第 3 步：上传完成后确认备份包存在',
      commands.uploadcheck,
      '',
      '# 第 4 步：解压并激活',
      commands.unpack,
      commands.activate,
      '',
      '# 第 5 步：验证（特别注意 VIRTUAL_ENV 是否符合预期）',
      commands.verify,
      '',
      '# 第 6 步：上传 VisDiff 项目代码之后进入目录',
      commands.cd,
    ].join('\n');

    return { commands, context };
  }

  function applyState() {
    const project = projectInput.value.trim();
    const envName = envInput.value.trim();
    const projectMessage = dirError(project, '项目目录名');
    const envMessage = dirError(envName, 'Python 环境名');
    const valid = { project: !projectMessage, env: !envMessage };
    const allValid = valid.project && valid.env;
    const showProjectError = dirty || project.length > 0;
    const showEnvError = dirty || envName.length > 0;

    projectInput.setAttribute('aria-invalid', String(showProjectError && Boolean(projectMessage)));
    envInput.setAttribute('aria-invalid', String(showEnvError && Boolean(envMessage)));
    projectError.textContent = showProjectError ? projectMessage : '';
    envError.textContent = showEnvError ? envMessage : '';

    if (allValid) {
      feedback.textContent = `已生成项目 ${project}、环境 ${envName} 的全部路径与命令。所有复制按钮均可使用。`;
    } else if (!dirty && !project) {
      feedback.textContent = '请先输入项目目录名称';
    } else {
      feedback.textContent = '请修正顶部标红的输入项，修正后对应的复制按钮会自动恢复。';
    }
    feedback.classList.toggle('ppu-feedback-error', !allValid && dirty);
    warnings.hidden = !allValid || (project === 'SR' && envName === 'visdiff');

    if (valid.project) {
      currentContext = commandsFor(project, valid.env ? envName : 'visdiff').context;
      for (const element of root.querySelectorAll('[data-template]')) {
        const ready = depsOf(element).every(dep => valid[dep]);
        element.textContent = ready
          ? interpolate(element.dataset.template, currentContext)
          : '请先修正顶部对应的输入项。';
      }
    } else {
      currentContext = {};
      for (const element of root.querySelectorAll('[data-template]')) {
        element.textContent = '请先输入项目目录名称';
      }
    }

    if (allValid) {
      const result = commandsFor(project, envName);
      currentCommands = result.commands;
      currentContext = result.context;
      for (const element of root.querySelectorAll('[data-command]')) {
        element.textContent = result.commands[element.dataset.command] || '';
      }
      try {
        window.localStorage.setItem('ppu-blog-project-name', project);
        window.localStorage.setItem('ppu-blog-env-name', envName);
      } catch (_) { /* storage disabled */ }
    } else {
      currentCommands = {};
      for (const element of root.querySelectorAll('[data-command]')) {
        element.textContent = valid.project ? '请先输入合法的环境名' : '请先输入项目目录名称';
      }
    }

    for (const button of buttons) {
      button.disabled = !depsOf(button).every(dep => valid[dep]);
    }
  }

  async function copyText(value) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try { await navigator.clipboard.writeText(value); return; } catch (_) { /* fallback */ }
    }
    const textarea = document.createElement('textarea');
    textarea.value = value;
    textarea.setAttribute('readonly', '');
    textarea.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    textarea.remove();
    if (!ok) throw new Error('clipboard denied');
  }

  root.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy]');
    if (!button || button.disabled || !root.contains(button)) return;
    const key = button.dataset.copy;
    const value = key.startsWith('path:')
      ? interpolate(key.slice(5), currentContext)
      : currentCommands[key];
    if (!value) return;
    const old = button.textContent;
    try {
      await copyText(value);
      button.textContent = '✓ 已复制';
    } catch (_) {
      button.textContent = '复制失败，请手动选中命令';
    }
    window.setTimeout(() => { button.textContent = old; }, 2300);
  });

  projectInput.addEventListener('input', () => { dirty = true; applyState(); });
  envInput.addEventListener('input', () => { dirty = true; applyState(); });
  resetButton.addEventListener('click', () => {
    dirty = false;
    projectInput.value = '';
    envInput.value = 'visdiff';
    try {
      window.localStorage.removeItem('ppu-blog-project-name');
      window.localStorage.removeItem('ppu-blog-env-name');
    } catch (_) { /* storage disabled */ }
    applyState();
    projectInput.focus();
  });

  try {
    const savedProject = window.localStorage.getItem('ppu-blog-project-name');
    if (savedProject && !dirError(savedProject, '项目目录名')) projectInput.value = savedProject;
    const savedEnv = window.localStorage.getItem('ppu-blog-env-name');
    if (savedEnv && !dirError(savedEnv, 'Python 环境名')) envInput.value = savedEnv;
  } catch (_) { /* storage disabled */ }

  applyState();
})();
