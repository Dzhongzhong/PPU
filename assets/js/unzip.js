/* ZIP 解压命令生成器：仅在浏览器本地运行，不上传任何输入。 */
(() => {
  'use strict';
  const root = document.querySelector('#unzip-guide');
  if (!root) return;

  const projectInput = root.querySelector('#unzip-project-name');
  const zipInput = root.querySelector('#unzip-zip-name');
  const targetInput = root.querySelector('#unzip-target-dir');
  const resetButton = root.querySelector('#unzip-reset');
  const feedback = root.querySelector('#unzip-feedback');
  const suggestion = root.querySelector('#unzip-target-suggestion');
  const copyButtons = [...root.querySelectorAll('[data-copy]')];
  const commandNodes = [...root.querySelectorAll('[data-command]')];
  const templateNodes = [...root.querySelectorAll('[data-template]')];

  const DIR_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;
  const ZIP_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*\.zip$/i;
  const MAX_DIR = 64;
  const MAX_ZIP = 128;
  const DEFAULTS = { project: 'SR', zip: 'Baselines.zip', target: 'Baselines' };
  const STORAGE = {
    project: 'ppu-unzip-project',
    zip: 'ppu-unzip-zip',
    target: 'ppu-unzip-target',
    targetTouched: 'ppu-unzip-target-touched',
  };

  let targetTouched = false;
  let commands = {};
  let context = {};

  const dirError = (value, label) => {
    if (!value) return `${label}不能为空。`;
    if (value.length > MAX_DIR) return `${label}不能超过 ${MAX_DIR} 个字符。`;
    if (!DIR_PATTERN.test(value)) return '只能包含英文字母、数字、下划线和短横线，且必须以字母或数字开头。';
    return '';
  };

  const zipError = value => {
    if (!value) return 'ZIP 压缩包名称不能为空。';
    if (value.length > MAX_ZIP) return `压缩包名不能超过 ${MAX_ZIP} 个字符。`;
    if (!ZIP_PATTERN.test(value)) return '只能包含英文字母、数字、点、下划线和短横线，且必须以 .zip 结尾。';
    return '';
  };

  const depsOf = node => (node.dataset.depends || '')
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);

  const interpolate = (value, ctx) => value.replace(
    /\{(project|zip|target|zipName|targetName|projectDir|zipPath|targetPath)\}/g,
    (_, name) => ctx[name] || ''
  );

  function getState() {
    const values = {
      project: projectInput.value.trim(),
      zip: zipInput.value.trim(),
      target: targetInput.value.trim(),
    };
    const errors = {
      project: dirError(values.project, '项目文件夹名称'),
      zip: zipError(values.zip),
      target: dirError(values.target, '解压目标文件夹名称'),
    };
    return {
      values,
      errors,
      valid: {
        project: !errors.project,
        zip: !errors.zip,
        target: !errors.target,
      },
    };
  }

  function build({ values, valid }) {
    const projectDir = valid.project ? `/workspace/${values.project}` : '';
    const zipPath = valid.project && valid.zip ? `${projectDir}/${values.zip}` : '';
    const targetPath = valid.project && valid.target ? `${projectDir}/${values.target}` : '';
    const built = {};

    if (valid.project && valid.zip) {
      built.checkZip = `ls -lh "${zipPath}"`;
      built.listZip = `unzip -l "${zipPath}" | head -n 20`;
      built.unzipHere = `cd "${projectDir}" && unzip "${values.zip}"`;
    }
    if (valid.project && valid.zip && valid.target) {
      built.unzipInto = `cd "${projectDir}" && unzip "${values.zip}" -d "${values.target}"`;
    }
    if (valid.project && valid.target) {
      built.checkResult = `ls -lh "${targetPath}/"`;
      built.cdTarget = `cd "${targetPath}"`;
    }

    return {
      commands: built,
      context: {
        project: values.project,
        zip: values.zip,
        target: values.target,
        zipName: values.zip,
        targetName: values.target,
        projectDir,
        zipPath,
        targetPath,
      },
    };
  }

  function setFieldState(input, errorNode, message) {
    input.setAttribute('aria-invalid', String(Boolean(message)));
    errorNode.textContent = message;
  }

  function save(values) {
    try {
      window.localStorage.setItem(STORAGE.project, values.project);
      window.localStorage.setItem(STORAGE.zip, values.zip);
      window.localStorage.setItem(STORAGE.target, values.target);
      window.localStorage.setItem(STORAGE.targetTouched, targetTouched ? '1' : '0');
    } catch (_) { /* storage disabled */ }
  }

  function render() {
    const state = getState();
    setFieldState(projectInput, root.querySelector('#unzip-project-error'), state.errors.project);
    setFieldState(zipInput, root.querySelector('#unzip-zip-error'), state.errors.zip);
    setFieldState(targetInput, root.querySelector('#unzip-target-error'), state.errors.target);

    const result = build(state);
    commands = result.commands;
    context = result.context;

    for (const node of commandNodes) {
      const deps = depsOf(node);
      const ready = deps.every(dep => state.valid[dep]);
      node.textContent = ready
        ? (commands[node.dataset.command] || '')
        : '请先修正顶部对应的输入项。';
    }
    for (const node of templateNodes) {
      const deps = depsOf(node);
      const ready = deps.every(dep => state.valid[dep]);
      node.textContent = ready
        ? interpolate(node.dataset.template, context)
        : '请先修正顶部输入项';
    }
    for (const button of copyButtons) {
      const deps = depsOf(button);
      button.disabled = !deps.every(dep => state.valid[dep]);
    }

    const allValid = state.valid.project && state.valid.zip && state.valid.target;
    feedback.textContent = allValid
      ? `已生成 PROJECT_NAME=${state.values.project}、ZIP_NAME=${state.values.zip}、TARGET_DIR=${state.values.target} 的全部命令。`
      : '请修正顶部标红的输入项，修正后对应的复制按钮会自动恢复。';
    feedback.classList.toggle('ppu-feedback-error', !allValid);
    if (allValid) save(state.values);
  }

  function suggestTarget() {
    if (targetTouched) return;
    const zip = zipInput.value.trim();
    if (zip.length > MAX_ZIP || !ZIP_PATTERN.test(zip)) return;
    const base = zip.replace(/\.zip$/i, '');
    if (!base || base.length > MAX_DIR || !DIR_PATTERN.test(base)) return;
    if (targetInput.value === base) return;
    targetInput.value = base;
    suggestion.textContent = `已根据压缩包名称建议目标目录：${base}`;
    suggestion.hidden = false;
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

  function restoreSavedValues() {
    try {
      const saved = {
        project: window.localStorage.getItem(STORAGE.project),
        zip: window.localStorage.getItem(STORAGE.zip),
        target: window.localStorage.getItem(STORAGE.target),
      };
      if (saved.project && !dirError(saved.project, '项目文件夹名称')) projectInput.value = saved.project;
      if (saved.zip && !zipError(saved.zip)) zipInput.value = saved.zip;
      if (saved.target && !dirError(saved.target, '解压目标文件夹名称')) targetInput.value = saved.target;
      targetTouched = window.localStorage.getItem(STORAGE.targetTouched) === '1';
    } catch (_) { /* storage disabled */ }
  }

  projectInput.addEventListener('input', render);
  zipInput.addEventListener('input', () => {
    suggestTarget();
    render();
  });
  targetInput.addEventListener('input', () => {
    targetTouched = true;
    suggestion.hidden = true;
    render();
  });
  resetButton.addEventListener('click', () => {
    projectInput.value = DEFAULTS.project;
    zipInput.value = DEFAULTS.zip;
    targetInput.value = DEFAULTS.target;
    targetTouched = false;
    suggestion.hidden = true;
    render();
    projectInput.focus();
  });

  root.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy]');
    if (!button || button.disabled || !root.contains(button)) return;
    const key = button.dataset.copy;
    const value = key.startsWith('path:') ? context[key.slice(5)] : commands[key];
    if (!value) return;
    const oldText = button.textContent;
    try {
      await copyText(value);
      button.textContent = '✓ 已复制';
    } catch (_) {
      button.textContent = '复制失败，请手动复制';
    }
    window.setTimeout(() => { button.textContent = oldText; }, 2300);
  });

  restoreSavedValues();
  render();
})();
