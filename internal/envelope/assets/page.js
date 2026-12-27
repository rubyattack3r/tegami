(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const form = $("open-form");
  const password = $("password");
  const reveal = $("reveal");
  const button = $("open-button");
  const buttonLabel = $("open-label");
  const status = $("status");
  const packageData = JSON.parse($("tegami-package").textContent);

  const {t, fill, formatSize, download} = pageUI;
  let lastStatus = null;
  const show = (key, values, state) => {
    lastStatus = key ? {key, values, state} : null;
    status.textContent = key ? t(key, values) : "";
    if (state) status.dataset.state = state;
    else delete status.dataset.state;
  };
  pageUI.setup(() => {
    fill($("file-size"), "envelope.size", {size: formatSize(packageData.size)}, "span", "mono");
    reveal.setAttribute("aria-label", t(password.type === "password" ? "password.show" : "password.hide"));
    if (lastStatus) show(lastStatus.key, lastStatus.values, lastStatus.state);
  });

  const encoded = (value) => new TextEncoder().encode(value);
  reveal.addEventListener("click", () => {
    const visible = password.type === "password";
    password.type = visible ? "text" : "password";
    reveal.querySelector("use").setAttribute("href", visible ? "#i-hide" : "#i-view");
    reveal.setAttribute("aria-label", t(visible ? "password.hide" : "password.show"));
    reveal.setAttribute("aria-pressed", String(visible));
    password.focus();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    show("");
    const passwordBytes = encoded(password.value);
    if (passwordBytes.length < 12 || passwordBytes.length > 4096 || /[\r\n\0]/.test(password.value)) {
      show("open.passwordShort", null, "error");
      password.focus();
      password.select();
      return;
    }
    button.disabled = true;
    password.readOnly = true;
    buttonLabel.textContent = t("open.decrypting");
    try {
      const contentKey = await envelopeCrypto.unwrap(packageData, "html", passwordBytes);
      // The real filename is sealed with the file and only revealed once it opens.
      const filename = await envelopeCrypto.openName(contentKey, packageData);
      const output = await envelopeCrypto.openRecords(contentKey, packageData, envelopeCrypto.pageRecords(), (done) => show("open.decryptingPercent", {percent: Math.floor(100 * done)}));
      download(output, filename, "application/octet-stream");
      password.value = "";
      show("open.downloaded", {name: filename}, "success");
    } catch (_) {
      show("open.wrong", null, "error");
      password.select();
    } finally {
      passwordBytes.fill(0);
      password.readOnly = false;
      button.disabled = false;
      buttonLabel.textContent = t("open.buttonDownload");
    }
  });
})();
