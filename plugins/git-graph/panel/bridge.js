// MCP Apps bridge used only when this view is mounted by the desktop host.
(() => {
  const graphScope = __GRAPH_SCOPE__;
  const pending = new Map();
  let nextId = 0;
  let hostOrigin = "*";

  function notify(message) {
    window.parent.postMessage({jsonrpc: "2.0", ...message}, hostOrigin);
  }

  window.addEventListener("message", event => {
    if (event.source !== window.parent) return;
    const reply = event.data;
    if (reply?.jsonrpc !== "2.0" || !pending.has(reply.id)) return;
    const request = pending.get(reply.id);
    pending.delete(reply.id);
    clearTimeout(request.timer);
    if (event.origin && event.origin !== "null") hostOrigin = event.origin;
    if (reply.error) request.reject(new Error(reply.error.message));
    else request.resolve(reply.result);
  });

  function call(method, params) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error("Codex 面板未响应，请刷新重试。"));
      }, 20000);
      pending.set(id, {resolve, reject, timer});
      notify({id, method, params});
    });
  }

  const ready = call("ui/initialize", {
    protocolVersion: "2026-01-26",
    appInfo: {name: "Git Graph", version: "1.0.7"},
    appCapabilities: {availableDisplayModes: ["inline", "fullscreen"]}
  }).then(({hostContext}) => {
    notify({method: "ui/notifications/initialized", params: {}});
    if (hostContext?.displayMode !== "inline" ||
        !hostContext.availableDisplayModes?.includes("fullscreen")) return;

    // A host may keep the embedded card when restoring an existing conversation.
    const expand = document.createElement("button");
    expand.textContent = "展开";
    expand.title = "展开 Git Graph 面板";
    expand.addEventListener("click", async () => {
      expand.disabled = true;
      try {
        const result = await call("ui/request-display-mode", {mode: "fullscreen"});
        expand.hidden = result.mode === "fullscreen";
      } catch {
        expand.textContent = "重试展开";
      } finally {
        expand.disabled = false;
      }
    });
    window.addEventListener("message", event => {
      if (event.source !== window.parent ||
          event.data?.method !== "ui/notifications/host-context-changed") return;
      const mode = event.data.params?.displayMode;
      if (mode) expand.hidden = mode !== "inline";
    });
    document.querySelector("header").append(expand);
  });

  window.gitGraphRead = async (route, params) => {
    await ready;
    const result = await call("tools/call", {
      name: "read_graph",
      arguments: {route, ...params, scope: graphScope}
    });
    if (result.isError) throw new Error(result.content?.[0]?.text || "读取仓库失败。");
    const graph = result._meta.graph;
    let label = document.getElementById("graph-context");
    if (!label) {
      label = document.createElement("div");
      label.id = "graph-context";
      label.style.cssText = "padding:6px 16px;font-size:12px;overflow-wrap:anywhere;color:#9aa8bb";
      document.querySelector("header").after(label);
    }
    label.textContent = graph.graphContext;
    return graph;
  };
})();
