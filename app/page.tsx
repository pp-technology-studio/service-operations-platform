"use client";

import { FormEvent, useMemo, useState } from "react";

type Status = "Intake" | "In progress" | "Review" | "Resolved";
type Priority = "Critical" | "High" | "Medium" | "Low";
type View = "overview" | "work-orders" | "clients" | "automations" | "reports";
type WorkOrder = {
  id: string; title: string; client: string; category: string; owner: string;
  priority: Priority; status: Status; sla: string; updated: string;
};

const stages: Status[] = ["Intake", "In progress", "Review", "Resolved"];
const seed: WorkOrder[] = [
  { id: "WO-1048", title: "New team member access", client: "Demo Account A", category: "Access", owner: "Service Desk", priority: "High", status: "Intake", sla: "43m", updated: "9 min ago" },
  { id: "WO-1047", title: "Quarterly export timing out", client: "Demo Account B", category: "Data", owner: "Data Support", priority: "Critical", status: "In progress", sla: "18m", updated: "14 min ago" },
  { id: "WO-1046", title: "Approval workflow adjustment", client: "Demo Account C", category: "Workflow", owner: "Service Desk", priority: "Medium", status: "Review", sla: "3h 12m", updated: "26 min ago" },
  { id: "WO-1045", title: "Branch dashboard permissions", client: "Demo Account D", category: "Security", owner: "Platform Support", priority: "High", status: "In progress", sla: "1h 05m", updated: "41 min ago" },
  { id: "WO-1044", title: "Invoice notification template", client: "Demo Account A", category: "Automation", owner: "Data Support", priority: "Low", status: "Resolved", sla: "Met", updated: "1h ago" },
  { id: "WO-1043", title: "Customer import validation", client: "Demo Account B", category: "Data", owner: "Service Desk", priority: "Medium", status: "Intake", sla: "4h 20m", updated: "2h ago" },
];
const filters = ["All work", "My work", "Urgent", "At risk"];
const nav: { id: View; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "OV" },
  { id: "work-orders", label: "Work orders", icon: "WO" },
  { id: "clients", label: "Clients", icon: "CL" },
  { id: "automations", label: "Automations", icon: "AU" },
  { id: "reports", label: "Reports", icon: "RP" },
];
const clients = [
  { name: "Demo Account A", industry: "Sample organization", contact: "Sample contact", health: "Healthy", plan: "Demonstration plan", satisfaction: "4.9", initials: "DA" },
  { name: "Demo Account B", industry: "Sample organization", contact: "Sample contact", health: "Needs attention", plan: "Demonstration plan", satisfaction: "4.5", initials: "DB" },
  { name: "Demo Account C", industry: "Sample organization", contact: "Sample contact", health: "Healthy", plan: "Demonstration plan", satisfaction: "4.8", initials: "DC" },
  { name: "Demo Account D", industry: "Sample organization", contact: "Sample contact", health: "Healthy", plan: "Demonstration plan", satisfaction: "4.9", initials: "DD" },
];
const automationSeed = [
  { id: "auto-1", name: "Request acknowledgement", trigger: "New request created", action: "Email client and assign owner", runs: "184", lastRun: "9 min ago" },
  { id: "auto-2", name: "SLA risk escalation", trigger: "SLA below 60 minutes", action: "Alert service lead in Teams", runs: "27", lastRun: "14 min ago" },
  { id: "auto-3", name: "Resolution follow-up", trigger: "Work order resolved", action: "Send satisfaction survey", runs: "96", lastRun: "1h ago" },
  { id: "auto-4", name: "Weekly operations digest", trigger: "Every Monday at 08:00", action: "Compile and email KPI report", runs: "18", lastRun: "2 days ago" },
];
const reportData = {
  "30 days": [42, 58, 51, 73, 66, 84, 78],
  "90 days": [31, 46, 54, 49, 68, 74, 88],
};
const slug = (value: string) => value.toLowerCase().replaceAll(" ", "-");

export default function Home() {
  const [activeView, setActiveView] = useState<View>("overview");
  const [orders, setOrders] = useState(seed);
  const [filter, setFilter] = useState("All work");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(seed[1].id);
  const [selectedClient, setSelectedClient] = useState(clients[0].name);
  const [automationEnabled, setAutomationEnabled] = useState<Record<string, boolean>>({ "auto-1": true, "auto-2": true, "auto-3": true, "auto-4": false });
  const [reportRange, setReportRange] = useState<keyof typeof reportData>("30 days");
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");

  const visible = useMemo(() => orders.filter((order) => {
    const text = [order.id, order.title, order.client, order.owner, order.category].join(" ").toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const matchesFilter =
      filter === "All work" ||
      (filter === "My work" && order.owner === "Service Desk") ||
      (filter === "Urgent" && ["Critical", "High"].includes(order.priority)) ||
      (filter === "At risk" && order.status !== "Resolved" && ["Critical", "High"].includes(order.priority));
    return matchesQuery && matchesFilter;
  }), [filter, orders, query]);

  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];
  const selectedClientProfile = clients.find((item) => item.name === selectedClient) ?? clients[0];
  const openCount = orders.filter((order) => order.status !== "Resolved").length;
  const activeCount = orders.filter((order) => order.status === "In progress").length;

  function navigate(view: View) {
    setActiveView(view);
    document.querySelector(".workspace")?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function advance() {
    const index = stages.indexOf(selected.status);
    if (index === stages.length - 1) return;
    setOrders((current) => current.map((order) =>
      order.id === selected.id ? { ...order, status: stages[index + 1], updated: "Just now" } : order
    ));
  }

  function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || !client.trim()) return;
    const number = Math.max(...orders.map((order) => Number(order.id.replace("WO-", "")))) + 1;
    const next: WorkOrder = {
      id: "WO-" + number, title: title.trim(), client: client.trim(), category: "General",
      owner: "Service Desk", priority: "Medium", status: "Intake", sla: "4h 00m", updated: "Just now",
    };
    setOrders((current) => [next, ...current]);
    setSelectedId(next.id);
    setActiveView("work-orders");
    setTitle("");
    setClient("");
    setModal(false);
  }

  const queue = (
    <section className="panel">
      <div className="panel-head">
        <div><p className="eyebrow">Live queue</p><h2>Work requiring attention</h2></div>
        <div className="filters" aria-label="Filter work orders">
          {filters.map((item) => <button key={item} type="button" aria-pressed={filter === item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
      </div>

      <div className="work">
        <div className="orders" role="list" aria-label="Work orders">
          <div className="list-head"><span>Request</span><span>Priority</span><span>Status</span><span>SLA</span></div>
          {visible.length ? visible.map((order) => (
            <button type="button" role="listitem" key={order.id} className={selected.id === order.id ? "order selected" : "order"} onClick={() => setSelectedId(order.id)}>
              <span className="order-main"><small>{order.id}</small><strong>{order.title}</strong><em>{order.client} · {order.category}</em></span>
              <span className={"pill priority-" + slug(order.priority)}>{order.priority}</span>
              <span className={"pill status-" + slug(order.status)}><i />{order.status}</span>
              <span className="sla"><strong>{order.sla}</strong><small>{order.updated}</small></span>
            </button>
          )) : <div className="empty"><strong>No matching work</strong><p>Try another filter or search term.</p></div>}
        </div>

        <aside className="detail" aria-label="Selected work order details">
          <div className="detail-top"><span className={"pill priority-" + slug(selected.priority)}>{selected.priority}</span><span className="sample-label">Sample record</span></div>
          <p className="detail-id">{selected.id}</p><h3>{selected.title}</h3><p className="client">{selected.client}</p>
          <div className="track" aria-label={"Status: " + selected.status}>{stages.map((stage, index) => <span key={stage} className={index <= stages.indexOf(selected.status) ? "complete" : ""} />)}</div>
          <div className="track-label"><span>Intake</span><span>Resolved</span></div>
          <dl>
            <div><dt>Owner</dt><dd><b>PZ</b>{selected.owner}</dd></div>
            <div><dt>Category</dt><dd>{selected.category}</dd></div>
            <div><dt>SLA remaining</dt><dd>{selected.sla}</dd></div>
            <div><dt>Last update</dt><dd>{selected.updated}</dd></div>
          </dl>
          <div className="activity"><p>Latest activity</p><article><i /><span><strong>Request triaged</strong><small>Priority and ownership confirmed.</small></span></article><article><i className="muted" /><span><strong>Client notified</strong><small>Automatic acknowledgement sent.</small></span></article></div>
          <button className="advance" type="button" onClick={advance} disabled={selected.status === "Resolved"}>{selected.status === "Resolved" ? "Work completed" : "Move to next stage"}<span>→</span></button>
        </aside>
      </div>
    </section>
  );

  return (
    <main className="shell">
      <aside className="sidebar">
        <Brand />
        <p className="nav-label">Workspace</p>
        <Navigation activeView={activeView} openCount={openCount} onNavigate={navigate} />
        <div className="grow" />
        <div className="health"><i />Demo systems operational<small>Illustrative status only</small></div>
        <div className="profile"><b>ST</b><span><strong>Service team</strong><small>Workspace admin</small></span><em>Demo</em></div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="mobile"><Brand /></div>
          <label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search work, clients, owners..." aria-label="Search work orders" /><kbd>⌘ K</kbd></label>
          <div className="top-actions"><span className="demo">Functional demo · Fictional sample data</span><span className="status-dot" aria-label="Illustrative demo status"><i /></span></div>
          <div className="mobile-nav"><Navigation activeView={activeView} openCount={openCount} onNavigate={navigate} /></div>
        </header>

        <div className="content" aria-live="polite">
          {activeView === "overview" && <>
            <ViewHeading eyebrow="Sample operational data" title="Good morning, team." description="Here is what needs attention across service operations." action={() => setModal(true)} />
            <section className="metrics" aria-label="Operational metrics">
              <Metric icon="OP" label="Open requests" value={String(openCount)} note={activeCount + " currently in progress"} trend="↑ 12%" tone="green" />
              <Metric icon="SL" label="SLA compliance" value="94.2%" note="Across the last 30 days" trend="↑ 2.4%" tone="cyan" />
              <Metric icon="RT" label="Avg. resolution" value="2.1h" note="Improving week over week" trend="↓ 18m" tone="violet" />
              <Metric icon="CS" label="Client satisfaction" value="4.8" note="Based on 64 responses" trend="↑ 0.3" tone="blue" />
            </section>
            {queue}
          </>}

          {activeView === "work-orders" && <>
            <ViewHeading eyebrow="Service delivery" title="Work orders" description="Prioritize, assign, and move every request from intake to resolution." action={() => setModal(true)} />
            <div className="view-summary"><span><strong>{openCount}</strong>Open</span><span><strong>{activeCount}</strong>In progress</span><span><strong>{orders.filter((order) => order.status === "Review").length}</strong>In review</span><span><strong>{orders.filter((order) => order.status === "Resolved").length}</strong>Resolved</span></div>
            {queue}
          </>}

          {activeView === "clients" && <>
            <ViewHeading eyebrow="Relationship management" title="Clients" description="See service health, active work, contacts, and satisfaction in one place." />
            <div className="client-layout">
              <section className="client-list" aria-label="Client accounts">
                {clients.map((item) => {
                  const count = orders.filter((order) => order.client === item.name && order.status !== "Resolved").length;
                  return <button key={item.name} type="button" className={selectedClient === item.name ? "client-card selected" : "client-card"} onClick={() => setSelectedClient(item.name)} aria-pressed={selectedClient === item.name}>
                    <span className="client-avatar">{item.initials}</span><span><strong>{item.name}</strong><small>{item.industry}</small></span><span className={item.health === "Healthy" ? "health-tag" : "health-tag attention"}>{item.health}</span><em>{count} open</em>
                  </button>;
                })}
              </section>
              <aside className="client-profile" aria-label={selectedClientProfile.name + " account details"}>
                <p className="eyebrow">Account overview</p><div className="client-title"><span className="client-avatar large">{selectedClientProfile.initials}</span><div><h2>{selectedClientProfile.name}</h2><p>{selectedClientProfile.industry}</p></div></div>
                <dl><div><dt>Primary contact</dt><dd>{selectedClientProfile.contact}</dd></div><div><dt>Service plan</dt><dd>{selectedClientProfile.plan}</dd></div><div><dt>Satisfaction</dt><dd>{selectedClientProfile.satisfaction} / 5.0</dd></div><div><dt>Open work</dt><dd>{orders.filter((order) => order.client === selectedClientProfile.name && order.status !== "Resolved").length} requests</dd></div></dl>
                <h3>Recent work</h3>{orders.filter((order) => order.client === selectedClientProfile.name).map((order) => <button key={order.id} className="client-work" type="button" onClick={() => { setSelectedId(order.id); navigate("work-orders"); }}><span><small>{order.id}</small><strong>{order.title}</strong></span><span className={"pill status-" + slug(order.status)}><i />{order.status}</span></button>)}
              </aside>
            </div>
          </>}

          {activeView === "automations" && <>
            <ViewHeading eyebrow="Workflow orchestration" title="Automations" description="Coordinate repeatable service actions and keep manual work focused on exceptions." />
            <div className="automation-summary"><span><strong>{Object.values(automationEnabled).filter(Boolean).length}</strong> active workflows</span><span><strong>305</strong> runs this month</span><span><strong>21.4h</strong> estimated time saved</span></div>
            <section className="automation-grid" aria-label="Automation workflows">
              {automationSeed.map((item) => <article className="automation-card" key={item.id}>
                <div className="automation-head"><span className="automation-icon">AU</span><button type="button" className={automationEnabled[item.id] ? "switch enabled" : "switch"} role="switch" aria-checked={automationEnabled[item.id]} aria-label={(automationEnabled[item.id] ? "Disable " : "Enable ") + item.name} onClick={() => setAutomationEnabled((current) => ({ ...current, [item.id]: !current[item.id] }))}><i /></button></div>
                <p className="eyebrow">{automationEnabled[item.id] ? "Active" : "Paused"}</p><h2>{item.name}</h2>
                <div className="flow"><span><small>When</small>{item.trigger}</span><b>→</b><span><small>Then</small>{item.action}</span></div>
                <footer><span><strong>{item.runs}</strong> runs</span><span>Last run {item.lastRun}</span></footer>
              </article>)}
            </section>
          </>}

          {activeView === "reports" && <>
            <ViewHeading eyebrow="Operational intelligence" title="Reports" description="Track service performance, demand, and client outcomes using transparent sample data." />
            <div className="report-range" aria-label="Report period">{(["30 days", "90 days"] as const).map((range) => <button type="button" key={range} className={reportRange === range ? "active" : ""} aria-pressed={reportRange === range} onClick={() => setReportRange(range)}>{range}</button>)}</div>
            <section className="metrics" aria-label="Report metrics">
              <Metric icon="VO" label="Request volume" value={reportRange === "30 days" ? "126" : "348"} note="All service categories" trend="↑ 8.1%" tone="green" />
              <Metric icon="FR" label="First response" value="12m" note="Median response time" trend="↓ 4m" tone="cyan" />
              <Metric icon="SL" label="SLA compliance" value="94.2%" note="Target is 92%" trend="↑ 2.4%" tone="violet" />
              <Metric icon="CS" label="Satisfaction" value="4.8" note="64 client responses" trend="↑ 0.3" tone="blue" />
            </section>
            <div className="report-layout">
              <section className="chart-card"><div><p className="eyebrow">Resolved work</p><h2>Resolution trend</h2></div><div className="bars" aria-label={"Resolution trend for " + reportRange}>{reportData[reportRange].map((value, index) => <span key={index} style={{ height: value + "%" }}><i>{value}</i></span>)}</div><div className="chart-labels"><span>Week 1</span><span>Week 7</span></div></section>
              <section className="category-card"><p className="eyebrow">Demand mix</p><h2>Requests by category</h2>{[["Data", 34], ["Access", 27], ["Workflow", 21], ["Security", 18]].map(([label, value]) => <div className="category-row" key={label}><span>{label}</span><div><i style={{ width: value + "%" }} /></div><strong>{value}%</strong></div>)}<p className="sample-note">Illustrative reporting data for product demonstration.</p></section>
            </div>
          </>}
        </div>
      </section>

      {modal && <div className="backdrop">
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="close" type="button" onClick={() => setModal(false)} aria-label="Close dialog">×</button>
          <p className="eyebrow">Create work</p><h2 id="modal-title">New service request</h2><p>Capture the essentials now. Enrich the request after intake.</p>
          <form onSubmit={createRequest}>
            <label>Request title<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add finance dashboard access" /></label>
            <label>Client<input value={client} onChange={(event) => setClient(event.target.value)} placeholder="Demo Account E" /></label>
            <div className="modal-actions"><button className="secondary" type="button" onClick={() => setModal(false)}>Cancel</button><button className="primary" type="submit" disabled={!title.trim() || !client.trim()}>Create request</button></div>
          </form>
        </section>
      </div>}
    </main>
  );
}

function Navigation({ activeView, openCount, onNavigate }: { activeView: View; openCount: number; onNavigate: (view: View) => void }) {
  return <nav aria-label="Primary navigation">{nav.map((item) => <button className={activeView === item.id ? "nav active" : "nav"} type="button" key={item.id} aria-current={activeView === item.id ? "page" : undefined} onClick={() => onNavigate(item.id)}><span>{item.icon}</span>{item.label}{item.id === "work-orders" && <small>{openCount}</small>}</button>)}</nav>;
}

function ViewHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: () => void }) {
  return <div className="heading"><div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action && <button className="primary" type="button" onClick={action}><span>+</span> New request</button>}</div>;
}

function Brand() {
  return <div className="brand"><span className="mark"><i /><i /></span><span><strong>OpsFlow</strong><small>P&amp;P Technology Studio</small></span></div>;
}

function Metric({ icon, label, value, note, trend, tone }: { icon: string; label: string; value: string; note: string; trend: string; tone: string }) {
  return <article className="metric"><div><span className={"metric-icon " + tone}>{icon}</span><em>{trend}</em></div><p>{label}</p><strong>{value}</strong><small>{note}</small></article>;
}
