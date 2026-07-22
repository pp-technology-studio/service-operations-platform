"use client";

import { FormEvent, useMemo, useState } from "react";

type Status = "Intake" | "In progress" | "Review" | "Resolved";
type Priority = "Critical" | "High" | "Medium" | "Low";
type WorkOrder = {
  id: string; title: string; client: string; category: string; owner: string;
  priority: Priority; status: Status; sla: string; updated: string;
};

const stages: Status[] = ["Intake", "In progress", "Review", "Resolved"];
const seed: WorkOrder[] = [
  { id: "WO-1048", title: "New team member access", client: "Atlas Construction", category: "Access", owner: "Pablo", priority: "High", status: "Intake", sla: "43m", updated: "9 min ago" },
  { id: "WO-1047", title: "Quarterly export timing out", client: "Northstar Retail", category: "Data", owner: "Maya", priority: "Critical", status: "In progress", sla: "18m", updated: "14 min ago" },
  { id: "WO-1046", title: "Approval workflow adjustment", client: "Lumen Health", category: "Workflow", owner: "Pablo", priority: "Medium", status: "Review", sla: "3h 12m", updated: "26 min ago" },
  { id: "WO-1045", title: "Branch dashboard permissions", client: "Cedar Finance", category: "Security", owner: "Noah", priority: "High", status: "In progress", sla: "1h 05m", updated: "41 min ago" },
  { id: "WO-1044", title: "Invoice notification template", client: "Atlas Construction", category: "Automation", owner: "Maya", priority: "Low", status: "Resolved", sla: "Met", updated: "1h ago" },
  { id: "WO-1043", title: "Customer import validation", client: "Northstar Retail", category: "Data", owner: "Pablo", priority: "Medium", status: "Intake", sla: "4h 20m", updated: "2h ago" },
];
const filters = ["All work", "My work", "Urgent", "At risk"];
const nav = [["Overview", "OV"], ["Work orders", "WO"], ["Clients", "CL"], ["Automations", "AU"], ["Reports", "RP"]];
const slug = (value: string) => value.toLowerCase().replace(" ", "-");

export default function Home() {
  const [orders, setOrders] = useState(seed);
  const [filter, setFilter] = useState("All work");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(seed[1].id);
  const [modal, setModal] = useState(false);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");

  const visible = useMemo(() => orders.filter((order) => {
    const text = [order.id, order.title, order.client, order.owner, order.category].join(" ").toLowerCase();
    const matchesQuery = text.includes(query.trim().toLowerCase());
    const matchesFilter =
      filter === "All work" ||
      (filter === "My work" && order.owner === "Pablo") ||
      (filter === "Urgent" && ["Critical", "High"].includes(order.priority)) ||
      (filter === "At risk" && order.status !== "Resolved" && ["Critical", "High"].includes(order.priority));
    return matchesQuery && matchesFilter;
  }), [filter, orders, query]);

  const selected = orders.find((order) => order.id === selectedId) ?? orders[0];
  const openCount = orders.filter((order) => order.status !== "Resolved").length;
  const activeCount = orders.filter((order) => order.status === "In progress").length;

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
      owner: "Pablo", priority: "Medium", status: "Intake", sla: "4h 00m", updated: "Just now",
    };
    setOrders((current) => [next, ...current]);
    setSelectedId(next.id);
    setTitle("");
    setClient("");
    setModal(false);
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <Brand />
        <p className="nav-label">Workspace</p>
        <nav aria-label="Primary navigation">
          {nav.map(([label, icon], index) => (
            <button className={index === 0 ? "nav active" : "nav"} type="button" key={label} aria-current={index === 0 ? "page" : undefined}>
              <span>{icon}</span>{label}
              {label === "Work orders" && <small>{openCount}</small>}
            </button>
          ))}
        </nav>
        <div className="grow" />
        <div className="health"><i />All systems operational<small>Last checked 2 min ago</small></div>
        <button className="profile" type="button"><b>PZ</b><span><strong>Pablo</strong><small>Workspace admin</small></span><em>•••</em></button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="mobile"><Brand /></div>
          <label className="search"><span>⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search work, clients, owners..." aria-label="Search work orders" /><kbd>⌘ K</kbd></label>
          <div className="top-actions"><span className="demo">Demo workspace</span><button className="bell" type="button" aria-label="Notifications">!<i /></button></div>
        </header>

        <div className="content">
          <div className="heading">
            <div><p className="eyebrow">Wednesday, July 22 · Sample operational data</p><h1>Good morning, Pablo.</h1><p>Here is what needs attention across service operations.</p></div>
            <button className="primary" type="button" onClick={() => setModal(true)}><span>+</span> New request</button>
          </div>

          <section className="metrics" aria-label="Operational metrics">
            <Metric icon="OP" label="Open requests" value={String(openCount)} note={activeCount + " currently in progress"} trend="↑ 12%" tone="green" />
            <Metric icon="SL" label="SLA compliance" value="94.2%" note="Across the last 30 days" trend="↑ 2.4%" tone="cyan" />
            <Metric icon="RT" label="Avg. resolution" value="2.1h" note="Improving week over week" trend="↓ 18m" tone="violet" />
            <Metric icon="CS" label="Client satisfaction" value="4.8" note="Based on 64 responses" trend="↑ 0.3" tone="blue" />
          </section>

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
                <div className="detail-top"><span className={"pill priority-" + slug(selected.priority)}>{selected.priority}</span><button type="button" aria-label="More actions">•••</button></div>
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
        </div>
      </section>

      {modal && <div className="backdrop">
        <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <button className="close" type="button" onClick={() => setModal(false)} aria-label="Close dialog">×</button>
          <p className="eyebrow">Create work</p><h2 id="modal-title">New service request</h2><p>Capture the essentials now. Enrich the request after intake.</p>
          <form onSubmit={createRequest}>
            <label>Request title<input autoFocus value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Add finance dashboard access" /></label>
            <label>Client<input value={client} onChange={(event) => setClient(event.target.value)} placeholder="Northstar Retail" /></label>
            <div className="modal-actions"><button className="secondary" type="button" onClick={() => setModal(false)}>Cancel</button><button className="primary" type="submit" disabled={!title.trim() || !client.trim()}>Create request</button></div>
          </form>
        </section>
      </div>}
    </main>
  );
}

function Brand() {
  return <div className="brand"><span className="mark"><i /><i /></span><span><strong>OpsFlow</strong><small>Pablozxch Studios</small></span></div>;
}

function Metric({ icon, label, value, note, trend, tone }: { icon: string; label: string; value: string; note: string; trend: string; tone: string }) {
  return <article className="metric"><div><span className={"metric-icon " + tone}>{icon}</span><em>{trend}</em></div><p>{label}</p><strong>{value}</strong><small>{note}</small></article>;
}
