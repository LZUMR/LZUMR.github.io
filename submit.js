(() => {
  const field = id => document.getElementById(id);
  for (const {name} of window.RESOURCE_CATALOG) {
    field("course").add(new Option(name, name));
  }
  const form = field("submission");
  form.oninput = event => event.target.setCustomValidity("");
  form.onsubmit = event => {
    event.preventDefault();
    const value = id => field(id).value.trim();
    const invalid = (id, message) => {
      field(id).setCustomValidity(message);
      field(id).reportValidity();
    };
    if (!value("title")) return invalid("title", "请填写资料名称");
    let url;
    try { url = new URL(value("link")); } catch {}
    if (!url || url.protocol !== "https:" || url.username || url.password) {
      return invalid("link", "请使用不含账号密码的 HTTPS 链接");
    }
    const item = {course:value("course"), name:value("title"), url:url.href, notes:value("notes")};
    const params = new URLSearchParams({
      filename: "_data/submissions/s" + crypto.randomUUID() + ".json",
      value: JSON.stringify(item, null, 2),
      message: "资料投稿 · " + item.name
    });
    location.assign("https://github.com/LZUMR/LZUMR.github.io/new/main?" + params);
  };
})();
