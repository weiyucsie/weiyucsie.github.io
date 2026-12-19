const find = (selector) => document.querySelector(selector);
const picker = find("#picker"),
  article = find("article"),
  error = find("#error");
const theme = find("#theme");
try {
  theme.value = localStorage.getItem("markdown-reader-theme") || "system";
} catch {}
document.documentElement.dataset.theme = theme.value;
theme.onchange = () => {
  document.documentElement.dataset.theme = theme.value;
  try {
    localStorage.setItem("markdown-reader-theme", theme.value);
  } catch {}
};

const escapeText = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
marked.use({
  gfm: true,
  renderer: {
    html({ text }) {
      return escapeText(text);
    },
    image({ text }) {
      return escapeText("〔圖片：" + (text || "無說明") + "〕");
    },
  },
});
function render(source) {
  const fragment = DOMPurify.sanitize(marked.parse(source), {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS:
      "h1 h2 h3 h4 h5 h6 hr br p blockquote pre code ul ol li input table thead tbody tr th td del em strong a".split(
        " ",
      ),
    ALLOWED_ATTR: [
      "href",
      "title",
      "start",
      "align",
      "type",
      "checked",
      "disabled",
    ],
    ALLOW_DATA_ATTR: false,
  });
  for (const link of fragment.querySelectorAll("a")) {
    if (!/^https?:\/\//i.test(link.getAttribute("href") || ""))
      link.removeAttribute("href");
    else {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }
  for (const box of fragment.querySelectorAll("input")) {
    box.type = "checkbox";
    box.disabled = true;
  }
  return fragment;
}
let sequence = 0;
async function readFile(filePromise) {
  const current = ++sequence;
  error.textContent = "";
  try {
    const file = await filePromise;
    if (current !== sequence) return;
    if (!/\.(md|markdown|mdown)$/i.test(file.name)) {
      error.textContent = "請選擇 .md、.markdown 或 .mdown 檔案。";
      return;
    }
    const source = await file.text();
    if (current !== sequence) return;
    article.replaceChildren(source.trim() ? render(source) : "這是空白文件。");
    find("#name").textContent = file.name;
    find("#welcome").hidden = true;
    find("#another").hidden = false;
    article.hidden = false;
    article.focus();
    window.scrollTo(0, 0);
  } catch {
    if (current === sequence) error.textContent = "無法讀取檔案，請重新選取。";
  }
}
find("#open").onclick = find("#another").onclick = () => picker.click();
picker.onchange = () => {
  if (picker.files.length) readFile(picker.files[0]);
  picker.value = "";
};
window.ondragover = (e) => {
  e.preventDefault();
  document.body.classList.add("drag");
};
window.ondragleave = (e) => {
  if (!e.relatedTarget) document.body.classList.remove("drag");
};
window.ondrop = (e) => {
  e.preventDefault();
  document.body.classList.remove("drag");
  if (e.dataTransfer.files.length) readFile(e.dataTransfer.files[0]);
};
window.launchQueue?.setConsumer(({ files }) => {
  if (files?.length) readFile(files[0].getFile());
});

async function prepareOffline() {
  const status = find("footer");
  try {
    const registration = await navigator.serviceWorker.register("./sw.js");
    if (!registration.active)
      await new Promise((resolve, reject) => {
        const worker = registration.installing || registration.waiting;
        if (!worker) return reject();
        function check() {
          if (worker.state === "activated") resolve();
          if (worker.state === "redundant") reject();
        }
        worker.addEventListener("statechange", check);
        check();
      });
    status.textContent = "✓ 已可離線閱讀";
  } catch {
    status.textContent = "離線快取未就緒，仍可開啟本機檔案";
  }
}
prepareOffline();
