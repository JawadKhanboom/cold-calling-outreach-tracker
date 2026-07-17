"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Niche = "Roofer" | "Dentist" | "Physiotherapist";
type Outcome = "Active" | "Closed" | "Lost";
type StageKey =
  | "researched"
  | "called"
  | "instagram"
  | "email"
  | "linkedin"
  | "followUp"
  | "audit"
  | "meeting";

type Prospect = {
  id: string;
  business: string;
  contact: string;
  niche: Niche;
  website: string;
  instagram: string;
  linkedin: string;
  phone: string;
  email: string;
  followUpDate: string;
  notes: string;
  outcome: Outcome;
  stages: Record<StageKey, boolean>;
  createdAt: string;
};

const STAGES: { key: StageKey; label: string; short: string }[] = [
  { key: "researched", label: "Researched", short: "Research" },
  { key: "called", label: "Called", short: "Call" },
  { key: "instagram", label: "Instagram DM sent", short: "Instagram" },
  { key: "email", label: "Email sent", short: "Email" },
  { key: "linkedin", label: "LinkedIn contacted", short: "LinkedIn" },
  { key: "followUp", label: "Follow-up 1", short: "Follow-up" },
  { key: "audit", label: "Audit sent", short: "Audit" },
  { key: "meeting", label: "Meeting booked", short: "Meeting" },
];

const EMPTY_STAGES: Prospect["stages"] = {
  researched: false,
  called: false,
  instagram: false,
  email: false,
  linkedin: false,
  followUp: false,
  audit: false,
  meeting: false,
};

const today = () => new Date().toISOString().slice(0, 10);
const dateAfter = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

const DEMO_PROSPECTS: Prospect[] = [
  {
    id: "demo-1",
    business: "Northstar Roofing",
    contact: "James",
    niche: "Roofer",
    website: "https://example.com",
    instagram: "",
    linkedin: "",
    phone: "+44 20 7946 0182",
    email: "hello@example.com",
    followUpDate: today(),
    notes: "Old mobile layout. Mention the quote form and emergency call button.",
    outcome: "Active",
    stages: { ...EMPTY_STAGES, researched: true, called: true },
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-2",
    business: "Harbour Dental Studio",
    contact: "Practice manager",
    niche: "Dentist",
    website: "https://example.com",
    instagram: "https://instagram.com",
    linkedin: "",
    phone: "+44 20 7946 0241",
    email: "reception@example.com",
    followUpDate: dateAfter(2),
    notes: "Active on Instagram; booking journey takes too many clicks.",
    outcome: "Active",
    stages: { ...EMPTY_STAGES, researched: true, instagram: true },
    createdAt: new Date().toISOString(),
  },
  {
    id: "demo-3",
    business: "MoveWell Physio",
    contact: "Sarah",
    niche: "Physiotherapist",
    website: "",
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    phone: "",
    email: "sarah@example.com",
    followUpDate: dateAfter(4),
    notes: "Owner-led practice. Send the treatment-page mini audit.",
    outcome: "Active",
    stages: { ...EMPTY_STAGES, researched: true, instagram: true, linkedin: true, email: true },
    createdAt: new Date().toISOString(),
  },
];

const STORAGE_KEY = "amplifyhub-outreach-prospects-v1";

function stageLabel(prospect: Prospect) {
  if (prospect.outcome !== "Active") return prospect.outcome;
  const completed = STAGES.filter((stage) => prospect.stages[stage.key]);
  return completed.at(-1)?.label ?? "Not started";
}

function nextStep(prospect: Prospect) {
  if (prospect.outcome === "Closed") return "Client won — prepare onboarding";
  if (prospect.outcome === "Lost") return "No action needed";
  if (prospect.stages.meeting) return "Follow up after the meeting and close the deal";

  const priority: Record<Niche, StageKey[]> = {
    Roofer: ["researched", "called", "email", "instagram", "followUp", "audit", "meeting", "linkedin"],
    Dentist: ["researched", "instagram", "called", "email", "linkedin", "followUp", "audit", "meeting"],
    Physiotherapist: ["researched", "instagram", "linkedin", "email", "called", "followUp", "audit", "meeting"],
  };
  const next = priority[prospect.niche].find((key) => !prospect.stages[key]);
  const phrases: Record<StageKey, string> = {
    researched: "Research their website and find one genuine issue",
    called: "Call and mention the specific website issue",
    instagram: "Send a short, personalised Instagram DM",
    email: "Email your observation and a clear next step",
    linkedin: "Contact the owner or practice manager on LinkedIn",
    followUp: "Send follow-up 1 and reference your earlier message",
    audit: "Send a 30–60 second personalised website audit",
    meeting: "Ask for a 15-minute discovery call",
  };
  return next ? phrases[next] : "Choose Closed or Lost to finish this prospect";
}

function formatDate(value: string) {
  if (!value) return "No date";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" }).format(
    new Date(`${value}T12:00:00`),
  );
}

export default function HomePage() {
  const [prospects, setProspects] = useState<Prospect[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Prospect | null>(null);
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState("All");
  const [status, setStatus] = useState("All");
  const [channel, setChannel] = useState("All");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      setProspects(saved ? JSON.parse(saved) : DEMO_PROSPECTS);
    } catch {
      setProspects(DEMO_PROSPECTS);
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prospects));
    } catch {
      // The app remains usable if storage is unavailable.
    }
  }, [prospects, hydrated]);

  const metrics = useMemo(() => {
    const active = prospects.filter((item) => item.outcome === "Active");
    return {
      total: prospects.length,
      active: active.length,
      due: active.filter((item) => item.followUpDate && item.followUpDate <= today()).length,
      meetings: prospects.filter((item) => item.stages.meeting).length,
      closed: prospects.filter((item) => item.outcome === "Closed").length,
    };
  }, [prospects]);

  const filtered = useMemo(() => {
    return prospects.filter((item) => {
      const haystack = `${item.business} ${item.contact} ${item.notes}`.toLowerCase();
      const matchesSearch = haystack.includes(search.toLowerCase());
      const matchesNiche = niche === "All" || item.niche === niche;
      const matchesStatus =
        status === "All" ||
        item.outcome === status ||
        (status === "Due" && item.outcome === "Active" && !!item.followUpDate && item.followUpDate <= today());
      const matchesChannel = channel === "All" || item.stages[channel as StageKey];
      return matchesSearch && matchesNiche && matchesStatus && matchesChannel;
    });
  }, [prospects, search, niche, status, channel]);

  const toggleStage = (id: string, key: StageKey) => {
    setProspects((current) =>
      current.map((item) =>
        item.id === id ? { ...item, stages: { ...item.stages, [key]: !item.stages[key] } } : item,
      ),
    );
  };

  const setOutcome = (id: string, outcome: Outcome) => {
    setProspects((current) => current.map((item) => (item.id === id ? { ...item, outcome } : item)));
  };

  const saveProspect = (prospect: Prospect) => {
    setProspects((current) => {
      const exists = current.some((item) => item.id === prospect.id);
      return exists ? current.map((item) => (item.id === prospect.id ? prospect : item)) : [prospect, ...current];
    });
    setEditing(null);
    setShowForm(false);
  };

  const removeProspect = (id: string) => {
    if (!window.confirm("Delete this prospect? This cannot be undone.")) return;
    setProspects((current) => current.filter((item) => item.id !== id));
  };

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">A</div>
          <div><strong>AmplifyHub</strong><span>OUTREACH OS</span></div>
        </div>
        <nav aria-label="Main navigation">
          <button className="nav-item active"><span>⌂</span> Prospect tracker</button>
          <button className="nav-item" onClick={() => setStatus("Due")}><span>↗</span> Follow-ups <b>{metrics.due}</b></button>
          <button className="nav-item" onClick={() => setStatus("Closed")}><span>✓</span> Won clients</button>
        </nav>
        <div className="sidebar-tip">
          <span className="eyebrow">TODAY&apos;S RULE</span>
          <p>One genuine observation beats ten generic messages.</p>
        </div>
        <div className="local-note"><span>●</span> Saved on this device</div>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p className="eyebrow gold">UK PROSPECTING WORKSPACE</p>
            <h1>Outreach pipeline</h1>
            <p className="subtitle">Know who to contact, where to reach them, and what to do next.</p>
          </div>
          <button className="primary-button" onClick={() => { setEditing(null); setShowForm(true); }}><span>＋</span> Add business</button>
        </header>

        <section className="metrics" aria-label="Pipeline summary">
          <Metric label="TOTAL PROSPECTS" value={metrics.total} detail="All saved businesses" />
          <Metric label="ACTIVE PIPELINE" value={metrics.active} detail="Currently in progress" />
          <Metric label="DUE NOW" value={metrics.due} detail="Follow-ups needing action" alert={metrics.due > 0} />
          <Metric label="MEETINGS" value={metrics.meetings} detail="Booked conversations" />
          <Metric label="CLIENTS WON" value={metrics.closed} detail="Closed successfully" highlight />
        </section>

        <section className="workspace-card">
          <div className="workspace-heading">
            <div><h2>Prospects</h2><span>{filtered.length} shown</span></div>
            <div className="filter-row">
              <label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search businesses..." /></label>
              <Filter value={niche} onChange={setNiche} label="Niche" options={["All", "Roofer", "Dentist", "Physiotherapist"]} />
              <Filter value={status} onChange={setStatus} label="Status" options={["All", "Active", "Due", "Closed", "Lost"]} />
              <Filter value={channel} onChange={setChannel} label="Channel" options={["All", "called", "instagram", "email", "linkedin"]} display={{ called: "Called", instagram: "Instagram", email: "Email", linkedin: "LinkedIn" }} />
            </div>
          </div>

          <div className="prospect-list">
            {filtered.length === 0 ? (
              <div className="empty-state"><div>⌕</div><h3>No prospects found</h3><p>Try clearing a filter or add your next UK business.</p><button className="secondary-button" onClick={() => { setNiche("All"); setStatus("All"); setChannel("All"); setSearch(""); }}>Clear filters</button></div>
            ) : filtered.map((prospect) => {
              const complete = STAGES.filter((stage) => prospect.stages[stage.key]).length;
              const isExpanded = expandedId === prospect.id;
              const due = prospect.outcome === "Active" && !!prospect.followUpDate && prospect.followUpDate <= today();
              return (
                <article className={`prospect ${isExpanded ? "expanded" : ""}`} key={prospect.id}>
                  <button className="prospect-summary" onClick={() => setExpandedId(isExpanded ? null : prospect.id)} aria-expanded={isExpanded}>
                    <span className={`niche-icon ${prospect.niche.toLowerCase()}`}>{prospect.niche.charAt(0)}</span>
                    <span className="business"><strong>{prospect.business}</strong><small>{prospect.contact || "No contact name"} · {prospect.niche}</small></span>
                    <span className="stage"><small>CURRENT STAGE</small><b>{stageLabel(prospect)}</b></span>
                    <span className="progress-wrap"><span className="progress-line"><i style={{ width: `${(complete / STAGES.length) * 100}%` }} /></span><small>{complete}/{STAGES.length} steps</small></span>
                    <span className={`follow-date ${due ? "overdue" : ""}`}><small>{due ? "ACTION DUE" : "FOLLOW-UP"}</small><b>{formatDate(prospect.followUpDate)}</b></span>
                    <span className="chevron">⌄</span>
                  </button>

                  {isExpanded && (
                    <div className="prospect-detail">
                      <div className="next-step">
                        <span>→</span><div><small>RECOMMENDED NEXT STEP</small><strong>{nextStep(prospect)}</strong></div>
                      </div>
                      <div className="detail-grid">
                        <div>
                          <h3>Outreach progress</h3>
                          <div className="stage-grid">
                            {STAGES.map((stage) => (
                              <label className={`stage-check ${prospect.stages[stage.key] ? "done" : ""}`} key={stage.key}>
                                <input type="checkbox" checked={prospect.stages[stage.key]} onChange={() => toggleStage(prospect.id, stage.key)} />
                                <span>{prospect.stages[stage.key] ? "✓" : ""}</span>{stage.label}
                              </label>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h3>Contact & notes</h3>
                          <div className="contact-links">
                            {prospect.phone && <a href={`tel:${prospect.phone}`}>☎ {prospect.phone}</a>}
                            {prospect.email && <a href={`mailto:${prospect.email}`}>✉ {prospect.email}</a>}
                            {prospect.website && <a href={prospect.website} target="_blank" rel="noreferrer">↗ Website</a>}
                            {prospect.instagram && <a href={prospect.instagram} target="_blank" rel="noreferrer">◎ Instagram</a>}
                            {prospect.linkedin && <a href={prospect.linkedin} target="_blank" rel="noreferrer">in LinkedIn</a>}
                          </div>
                          <p className="notes">{prospect.notes || "No notes yet."}</p>
                        </div>
                      </div>
                      <div className="detail-actions">
                        <div className="outcome-control"><span>Outcome</span>{(["Active", "Closed", "Lost"] as Outcome[]).map((value) => <button key={value} className={prospect.outcome === value ? `selected ${value.toLowerCase()}` : ""} onClick={() => setOutcome(prospect.id, value)}>{value}</button>)}</div>
                        <div><button className="text-button" onClick={() => { setEditing(prospect); setShowForm(true); }}>Edit details</button><button className="text-button danger" onClick={() => removeProspect(prospect.id)}>Delete</button></div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </section>

      {showForm && <ProspectForm initial={editing} onClose={() => { setShowForm(false); setEditing(null); }} onSave={saveProspect} />}
    </main>
  );
}

function Metric({ label, value, detail, alert, highlight }: { label: string; value: number; detail: string; alert?: boolean; highlight?: boolean }) {
  return <div className={`metric-card ${alert ? "alert" : ""} ${highlight ? "highlight" : ""}`}><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div><i>{highlight ? "✓" : alert ? "!" : "↗"}</i></div>;
}

function Filter({ value, onChange, label, options, display = {} }: { value: string; onChange: (value: string) => void; label: string; options: string[]; display?: Record<string, string> }) {
  return <label className="select-filter"><span className="sr-only">Filter by {label}</span><select value={value} onChange={(event) => onChange(event.target.value)}>{options.map((option) => <option key={option} value={option}>{option === "All" ? `All ${label.toLowerCase()}s` : display[option] || option}</option>)}</select></label>;
}

function ProspectForm({ initial, onClose, onSave }: { initial: Prospect | null; onClose: () => void; onSave: (prospect: Prospect) => void }) {
  const [form, setForm] = useState<Prospect>(initial ?? {
    id: crypto.randomUUID(), business: "", contact: "", niche: "Roofer", website: "", instagram: "", linkedin: "", phone: "", email: "", followUpDate: dateAfter(3), notes: "", outcome: "Active", stages: { ...EMPTY_STAGES }, createdAt: new Date().toISOString(),
  });

  const update = <K extends keyof Prospect>(key: K, value: Prospect[K]) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event: FormEvent) => { event.preventDefault(); onSave({ ...form, business: form.business.trim() }); };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="modal-header"><div><span className="eyebrow gold">PROSPECT DETAILS</span><h2 id="form-title">{initial ? "Edit business" : "Add a new business"}</h2></div><button className="close-button" onClick={onClose} aria-label="Close">×</button></div>
        <form onSubmit={submit}>
          <div className="form-grid">
            <Field label="Business name *"><input required autoFocus value={form.business} onChange={(event) => update("business", event.target.value)} placeholder="e.g. Peak Roofing Ltd" /></Field>
            <Field label="Niche"><select value={form.niche} onChange={(event) => update("niche", event.target.value as Niche)}><option>Roofer</option><option>Dentist</option><option>Physiotherapist</option></select></Field>
            <Field label="Contact person"><input value={form.contact} onChange={(event) => update("contact", event.target.value)} placeholder="Owner or manager" /></Field>
            <Field label="Follow-up date"><input type="date" value={form.followUpDate} onChange={(event) => update("followUpDate", event.target.value)} /></Field>
          </div>
          <div className="form-section"><h3>Contact channels</h3><div className="form-grid">
            <Field label="Website"><input type="url" value={form.website} onChange={(event) => update("website", event.target.value)} placeholder="https://" /></Field>
            <Field label="Instagram"><input type="url" value={form.instagram} onChange={(event) => update("instagram", event.target.value)} placeholder="https://instagram.com/..." /></Field>
            <Field label="LinkedIn"><input type="url" value={form.linkedin} onChange={(event) => update("linkedin", event.target.value)} placeholder="https://linkedin.com/..." /></Field>
            <Field label="Phone"><input type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} placeholder="+44 ..." /></Field>
            <Field label="Email"><input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="name@business.co.uk" /></Field>
          </div></div>
          <Field label="Notes"><textarea rows={4} value={form.notes} onChange={(event) => update("notes", event.target.value)} placeholder="Website issue, objection, message angle, or anything to remember..." /></Field>
          <label className="researched-toggle"><input type="checkbox" checked={form.stages.researched} onChange={(event) => update("stages", { ...form.stages, researched: event.target.checked })} /><span>✓</span> I have researched this business</label>
          <div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" type="submit">{initial ? "Save changes" : "Add prospect"}</button></div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="field"><span>{label}</span>{children}</label>;
}
