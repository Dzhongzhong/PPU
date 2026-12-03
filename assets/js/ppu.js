/* PPU 交互式命令生成器：仅在浏览器本地运行，不上传项目名。 */
(() => {
  'use strict';
  const root = document.querySelector('#ppu-guide');
  if (!root) return;

  const input = root.querySelector('#ppu-project-name');
  const feedback = root.querySelector('#ppu-feedback');
  const warnings = root.querySelector('#ppu-relocation-warning');
  const buttons = [...root.querySelectorAll('[data-copy]')];
  const resetButton = root.querySelector('#ppu-reset');
  const pattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
  const maxLength = 64;
  let currentCommands = {};
  let currentProject = '';

  const interpolate = (value, context) => value.replace(/\{(project|dir|env|backup|code|newbackup)\}/g, (_, name) => context[name]);

  function commandsFor(project) {
    const dir = `/workspace/${project}`;
    const env = `${dir}/envs/visdiff`;
    const backup = `${dir}/visdiff_env.tar.gz`;
    const newbackup = `${dir}/visdiff_env_new.tar.gz`;
    const code = `${dir}/VisDiff`;
    const context = { project, dir, env, backup, newbackup, code };

    const commands = {
      init: `export PROJECT_NAME="${project}"\nexport PROJECT_DIR="/workspace/\${PROJECT_NAME}"\nprintf '项目目录：%s\\n' "\${PROJECT_DIR}"`,
      prompt: `read -rp "请输入项目文件夹名（例如 SR）: " PROJECT_NAME\nif [[ "$PROJECT_NAME" =~ ^[A-Za-z0-9][A-Za-z0-9_-]*$ ]]; then\n  export PROJECT_DIR="/workspace/$PROJECT_NAME"\n  printf '项目目录：%s\\n' "$PROJECT_DIR"\nelse\n  unset PROJECT_DIR\n  echo '目录名不合法：请使用字母、数字、下划线或短横线。'\nfi`,
      mkdir: `mkdir -p "${dir}/envs"`,
      uploadcheck: `ls -lh "${backup}"`,
      unpack: `tar -xzpf "${backup}" -C "${dir}/envs/"`,
      activate: `source "${env}/bin/activate"`,
      verify: `command -v python\npython --version\nprintf 'VIRTUAL_ENV=%s\\n' "\${VIRTUAL_ENV:-未设置}"\npython -c 'import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.device_count())'`,
      cd: `cd "${code}"`,
      backupnew: `tar -czpf "${newbackup}" -C "${dir}/envs" visdiff`,
      deactivate: `deactivate`,
      piplist: `python -m pip list`,
      whichpython: `command -v python`,
      ppustatus: `ppu-smi`,
      ppumonitor: `watch -n 1 ppu-smi`,
      diagnosis: `# 检查 activate 是否记录了旧的绝对路径\ngrep -n '^VIRTUAL_ENV=' "${env}/bin/activate"\n# 检查 pip 脚本第一行的解释器路径\nhead -n 1 "${env}/bin/pip"\n# 激活后检查真实状态\nsource "${env}/bin/activate"\nprintf 'VIRTUAL_ENV=%s\\n' "\${VIRTUAL_ENV:-未设置}"\ncommand -v python`,
      tree: `${dir}/\n├── visdiff_env.tar.gz         # 上传的环境备份\n├── envs/\n│   └── visdiff/             # 恢复后的 Python 环境\n│       ├── bin/\n│       ├── lib/\n│       └── pyvenv.cfg\n└── VisDiff/                 # 实验项目代码（需另行上传）`,
      expected: `${env}/bin/python\nPython 3.10.13\n2.4.0 True 2`,
    };

    commands.full = [
      '# 请先通过 MobaXterm 上传 visdiff_env.tar.gz；然后执行：',
      `mkdir -p "${dir}/envs" && \\`,
      `ls -lh "${backup}" && \\`,
      `tar -xzpf "${backup}" -C "${dir}/envs/" && \\`,
      `source "${env}/bin/activate" && \\`,
      `printf 'VIRTUAL_ENV=%s\\n' "\${VIRTUAL_ENV:-未设置}" && \\`,
      `command -v python && python --version && \\`,
      `python -c 'import torch; print(torch.__version__, torch.cuda.is_available(), torch.cuda.device_count())'`,
    ].join('\n');

    commands.all = [
      '# 第 1 步：在 PPU 服务器上设置当前项目目录',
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
    const project = input.value.trim();
    const valid = project.length <= maxLength && pattern.test(project);
    currentProject = valid ? project : '';

    input.setAttribute('aria-invalid', String(!valid && input.value !== ''));
    root.classList.toggle('ppu-no-project', !valid);
    feedback.textContent = valid
      ? `已生成 ${project} 的所有路径与命令。所有复制按钮均可使用。`
      : input.value
        ? '项目名不合法。请使用 1–64 个字母、数字、下划线或短横线，并以字母或数字开头。'
        : '先输入项目目录名，才会生成可直接执行的命令。';
    feedback.classList.toggle('ppu-feedback-error', !valid && input.value !== '');
    warnings.hidden = !valid || project === 'SR';

    if (valid) {
      const { commands, context } = commandsFor(project);
      currentCommands = commands;
      for (const element of root.querySelectorAll('[data-command]')) {
        element.textContent = commands[element.dataset.command] || '';
      }
      for (const element of root.querySelectorAll('[data-template]')) {
        element.textContent = interpolate(element.dataset.template, context);
      }
      try { window.localStorage.setItem('ppu-blog-project-name', project); } catch (_) { /* storage disabled */ }
    } else {
      currentCommands = {};
      for (const element of root.querySelectorAll('[data-command]')) {
        element.textContent = '请先在页面顶部输入项目目录名称';
      }
      for (const element of root.querySelectorAll('[data-template]')) {
        element.textContent = '输入项目名后自动显示';
      }
    }
    for (const button of buttons) button.disabled = !valid;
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
    const { context } = commandsFor(currentProject);
    const value = key.startsWith('path:')
      ? interpolate(key.slice(5), context)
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

  input.addEventListener('input', applyState);
  resetButton.addEventListener('click', () => {
    input.value = '';
    try { window.localStorage.removeItem('ppu-blog-project-name'); } catch (_) { /* storage disabled */ }
    applyState();
    input.focus();
  });
  try {
    const saved = window.localStorage.getItem('ppu-blog-project-name');
    if (saved && saved.length <= maxLength && pattern.test(saved)) input.value = saved;
  } catch (_) { /* storage disabled */ }
  applyState();
})();
