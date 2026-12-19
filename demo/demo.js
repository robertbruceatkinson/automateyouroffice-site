(function () {
  var MASTER = "agent_0701ma4ef7n8fh7va4gxrby2c2vd";
  var AGENT = /^agent_[a-zA-Z0-9]+$/;
  var REGISTRY = {
    chloe: { businessName: "", agentId: MASTER },
    "plumbers-qld": { businessName: "Plumbers QLD", agentId: "agent_2501ma5w0rf9et598b0tbj75t79q", industry: "Plumbing" },
    "grk-plumbing": { businessName: "GRK Plumbing", agentId: "agent_9301ma5ybmftevnbat49mjghfmbz", industry: "Plumbing" },
    "be-dental": { businessName: "BE Dental", agentId: "agent_7301ma5ybeypff2atmqtyekxfn10", industry: "Dental" },
    "welcome-ready": { businessName: "Welcome Ready", agentId: "agent_3301ma602pjsenb95dnr6zfq2ppt" }
  };

  function cleanName(raw) {
    return String(raw || "").replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
  }

  function validAgent(id) {
    return AGENT.test(id || "") ? id : "";
  }

  function slugFromPath() {
    var path = location.pathname.replace(/\/+$/, "").replace(/\/index\.html$/, "");
    var match = path.match(/^\/demo(?:\/([^/]+))?$/);
    if (!match || !match[1] || match[1] === "index.html") return "";
    try { return decodeURIComponent(match[1]); } catch (e) { return match[1]; }
  }

  function applyRegistry(data) {
    if (!data || typeof data !== "object") return;
    Object.keys(data).forEach(function (key) {
      var row = data[key];
      if (!row || typeof row !== "object") return;
      var id = validAgent(row.agentId);
      if (!id) return;
      REGISTRY[key] = {
        businessName: cleanName(row.businessName),
        agentId: id,
        industry: cleanName(row.industry)
      };
    });
  }

  function resolve() {
    var params = new URLSearchParams(location.search);
    var slug = cleanName(params.get("slug")) || slugFromPath();
    var fromRegistry = REGISTRY[slug] || null;
    var queryAgent = validAgent(params.get("a") || "");
    var queryName = cleanName(params.get("n"));
    var agentId = queryAgent || (fromRegistry && fromRegistry.agentId) || "";
    var name = queryName || (fromRegistry && fromRegistry.businessName) || "";
    var usedMaster = false;
    if (!agentId) {
      agentId = MASTER;
      usedMaster = true;
      if (!queryName) name = "";
    }
    return { slug: slug, agentId: agentId, name: name, master: agentId === MASTER && !name, usedMaster: usedMaster };
  }

  function paint(info) {
    var title = document.getElementById("title");
    var sub = document.getElementById("sub");
    var talk = document.getElementById("talk");
    var host = document.getElementById("widget");
    var headline = info.name ? "Meet Chloe for " + info.name : "Meet Chloe";
    title.textContent = headline;
    document.title = headline + " | Automate Your Office";
    sub.textContent = "";
    if (info.name) {
      sub.appendChild(document.createTextNode("This is a quick demo built off "));
      sub.appendChild(document.createTextNode(info.name));
      sub.appendChild(document.createTextNode("'s public site. Once trained on your pricing, quotes, and calendar, she books jobs straight in and sorts the rest out for you."));
    } else {
      sub.textContent = "This is a quick demo. Once trained on your pricing, quotes, and calendar, she books jobs straight in and sorts the rest out for you.";
    }
    talk.href = "https://elevenlabs.io/app/talk-to?agent_id=" + info.agentId;
    host.textContent = "";
    var widget = document.createElement("elevenlabs-convai");
    widget.setAttribute("agent-id", info.agentId);
    host.appendChild(widget);
    if (!document.querySelector("script[data-convai]")) {
      var script = document.createElement("script");
      script.src = "https://unpkg.com/@elevenlabs/convai-widget-embed";
      script.async = true;
      script.setAttribute("data-convai", "1");
      document.body.appendChild(script);
    }
  }

  function start() {
    paint(resolve());
  }

  fetch("/demos.json", { cache: "no-cache" })
    .then(function (response) { return response.ok ? response.json() : null; })
    .then(function (data) { applyRegistry(data); start(); })
    .catch(start);
})();
