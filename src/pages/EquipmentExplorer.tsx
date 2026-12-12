import { useState } from "react";
import { ErrorState, LoadingState } from "@/components/ui/States";
import { SearchBox } from "@/components/ui/SearchBox";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { env } from "@/config/env";
import { useAuth } from "@/features/auth/AuthContext";
import { useEquipmentQuery } from "@/hooks/queries";
import { formatCurrency } from "@/lib/utils";
import { formatDate } from "@/lib/dates";
import {
  EQUIPMENT_CONDITIONS,
  getEquipmentConditionCounts,
  getInventoryUnitCount,
} from "./inventoryMetrics";

function EquipmentIllustration({ item }: { item: { equipment_name: string; sport_name: string } }) {
  const name = item.equipment_name.toLowerCase();
  const type = name.includes("bow") ? "bow" : name.includes("racquet") ? "racquet" : name.includes("bat") ? "bat" : name.includes("ball") ? "ball" : name.includes("bibs") ? "bibs" : name.includes("kickboard") ? "board" : name.includes("gate") ? "gates" : "kit";
  return (
    <svg className={`equipment-illustration is-${type}`} viewBox="0 0 360 280" role="img" aria-label={`${item.equipment_name} illustration for ${item.sport_name}`}>
      <path className="equipment-technical-frame" d="M24 24h312v232H24zM24 54h28m256 172h28M58 24v14m244 204v14" />
      {type === "bow" ? (
        <g><path d="M131 49c91 26 91 156 0 182m0-182 102 91-102 91m85-91h66m-8-11 13 11-13 11" /><path d="m168 91 80 40-80 40" /></g>
      ) : type === "racquet" ? (
        <g><ellipse cx="185" cy="117" rx="64" ry="82" transform="rotate(26 185 117)" /><path d="m221 185 70 54m-116-175 67 106m-95-90 106 67m-118-27 128 10m-125 20 116-49m-103 82 83-99m-57 115 39-130" /></g>
      ) : type === "bat" ? (
        <g><path d="m115 217 17 15c8 7 19 5 25-3l103-143c9-13 6-31-7-40-13-9-31-6-40 7L110 194c-6 8-4 18 5 23Z" /><path d="m129 205 29 23m67-171 42 30" /></g>
      ) : type === "ball" ? (
        <g><circle cx="180" cy="140" r="91" /><path d="M180 49c-25 33-25 149 0 182m-1-182c25 33 25 149 0 182M89 140h182M115 78c43 29 87 95 130 124m-130 0c43-29 87-95 130-124" /></g>
      ) : type === "bibs" ? (
        <g><path d="m87 91 36-20 27 20h60l27-20 36 20-19 47-21-11v88H127v-88l-21 11z" /><path d="m149 91-13 30m74-30 13 30m-47-30v104" /></g>
      ) : type === "board" ? (
        <g><path d="M113 66h132l32 138c5 20-7 39-26 39H107c-19 0-31-19-26-39z" /><path d="M113 66c0-25 132-25 132 0M137 92v34m54-34v34" /></g>
      ) : type === "gates" ? (
        <g><path d="M97 224V78m166 146V78M97 104h166M97 138h166m-142-34v34m48-34v34m48-34v34" /><circle cx="180" cy="121" r="22" /><path d="M180 99v44m-22-22h44" /></g>
      ) : (
        <g><path d="M92 95h176v95H92zM123 190v35m114-35v35M123 225h114" /><path d="M128 115h104m-104 26h104m-104 26h104" /></g>
      )}
      <circle className="equipment-illustration-node" cx="180" cy="140" r="4" />
      <text x="34" y="46">{item.sport_name.toUpperCase()}</text>
      <text x="326" y="242" textAnchor="end">EQUIPMENT / RECORD</text>
    </svg>
  );
}

export function EquipmentExplorer() {
  const { isStaff } = useAuth();
  const enabled = isStaff || env.seedEnabled;
  const query = useEquipmentQuery("", enabled);
  const [search, setSearch] = useState("");
  const [sportFilter, setSportFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("name");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const inventory = query.data || [];
  const needle = search.trim().toLocaleLowerCase();
  const filtered = inventory
    .filter((item) =>
      !needle ||
      `${item.equipment_name} ${item.sport_name}`.toLocaleLowerCase().includes(needle),
    )
    .filter((item) => sportFilter === "all" || item.sport_name === sportFilter)
    .filter((item) => conditionFilter === "all" || (item.equipment_condition || "Unknown") === conditionFilter)
    .toSorted((a, b) => {
      if (sortOrder === "quantity") return b.quantity - a.quantity;
      if (sortOrder === "purchase") return (b.purchase_date || "").localeCompare(a.purchase_date || "");
      return a.equipment_name.localeCompare(b.equipment_name);
    });
  const selected = filtered.find((item) => item.equipment_id === selectedId) || filtered[0] || null;
  const sports = [...new Set(inventory.map((item) => item.sport_name))].sort((a, b) => a.localeCompare(b));
  const conditionCounts = getEquipmentConditionCounts(inventory);
  const alertCount = conditionCounts.Fair + conditionCounts.Poor;

  if (!enabled) {
    return <div className="equipment-empty" role="status"><strong>Inventory data restricted</strong><span>The connected API does not expose equipment records to this account role.</span></div>;
  }
  if (query.isLoading) return <LoadingState label="Loading sports inventory…" />;
  if (query.isError) return <ErrorState message="We couldn’t load equipment records." onRetry={() => void query.refetch()} />;

  return (
    <div className="equipment-center">
      <div className="equipment-overview">
        <div><span>LISTED EQUIPMENT TYPES</span><strong>{inventory.length}</strong></div>
        <div><span>RECORDED STOCK UNITS</span><strong>{getInventoryUnitCount(inventory).toLocaleString("en-IN")}</strong></div>
        <div className={alertCount ? "is-attention" : ""}><span>FAIR / POOR CONDITION</span><strong>{alertCount}</strong></div>
      </div>

      <section className="equipment-condition-band" aria-label="Condition distribution">
        <div className="equipment-condition-heading">
          <div><p className="equipment-kicker">INVENTORY CONDITION</p><h2>Condition check</h2></div>
          <span>{inventory.length} source records</span>
        </div>
        <div className="equipment-condition-bars">
          {EQUIPMENT_CONDITIONS.map((condition) => {
            const count = conditionCounts[condition];
            return (
              <div className={`equipment-condition-row condition-${condition.toLowerCase()}`} key={condition}>
                <span>{condition}</span><div><i style={{ transform: `scaleX(${inventory.length ? count / inventory.length : 0})` }} /></div><strong>{count}</strong>
              </div>
            );
          })}
        </div>
      </section>

      <div className="equipment-workbench">
        <aside className="equipment-index">
          <div className="equipment-index-title"><span>CATALOG / {filtered.length.toString().padStart(2, "0")}</span><strong>Club inventory</strong></div>
          <div className="equipment-filters">
            <SearchBox value={search} onChange={setSearch} placeholder="Search equipment or sport…" label="Search equipment inventory" />
            <label><span>SPORT</span><select value={sportFilter} onChange={(event) => setSportFilter(event.target.value)}><option value="all">All sports</option>{sports.map((sport) => <option value={sport} key={sport}>{sport}</option>)}</select></label>
            <label><span>CONDITION</span><select value={conditionFilter} onChange={(event) => setConditionFilter(event.target.value)}><option value="all">All conditions</option>{EQUIPMENT_CONDITIONS.map((condition) => <option value={condition} key={condition}>{condition}</option>)}</select></label>
            <label><span>SORT</span><select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option value="name">Name A–Z</option><option value="quantity">Largest quantity</option><option value="purchase">Recently purchased</option></select></label>
          </div>
          {filtered.length ? (
            <div className="equipment-list" role="group" aria-label="Select equipment record">
              {filtered.map((item, index) => (
                <button type="button" key={item.equipment_id} aria-pressed={selected?.equipment_id === item.equipment_id} className={`equipment-list-item${selected?.equipment_id === item.equipment_id ? " is-selected" : ""}`} onClick={() => setSelectedId(item.equipment_id)}>
                  <span>{String(index + 1).padStart(2, "0")}</span><strong>{item.equipment_name}</strong><small>{item.sport_name}</small>
                </button>
              ))}
            </div>
          ) : <div className="equipment-empty"><strong>No equipment matches</strong><button type="button" onClick={() => { setSearch(""); setSportFilter("all"); setConditionFilter("all"); }}>Clear filters</button></div>}
          {alertCount ? (
            <div className="equipment-attention">
              <span>REVIEW CONDITION</span>
              <strong>{alertCount} listed record{alertCount === 1 ? "" : "s"} marked Fair or Poor</strong>
              <small>Condition only · no maintenance status is recorded.</small>
            </div>
          ) : null}
        </aside>

        <section className="equipment-profile" aria-live="polite" aria-atomic="true">
          {selected ? (
            <>
              <div className="equipment-profile-head"><span>INVENTORY RECORD / #{String(selected.equipment_id).padStart(3, "0")}</span><StatusBadge status={selected.equipment_condition || "Unknown"}>{selected.equipment_condition || "Unknown"}</StatusBadge></div>
              <div className="equipment-illustration-stage"><EquipmentIllustration item={selected} /></div>
              <p className="equipment-profile-kicker">{selected.sport_name} / EQUIPMENT</p>
              <h2 key={selected.equipment_id}>{selected.equipment_name}</h2>
              <div className="equipment-profile-facts">
                <div><span>QUANTITY</span><strong>{selected.quantity}</strong></div>
                <div><span>RECORDED PRICE</span><strong>{formatCurrency(selected.price)}</strong></div>
                <div><span>CONDITION</span><strong>{selected.equipment_condition || "Unknown"}</strong></div>
                <div><span>PURCHASED</span><strong>{selected.purchase_date ? formatDate(selected.purchase_date) : "Not recorded"}</strong></div>
              </div>
            </>
          ) : <div className="equipment-empty"><strong>No inventory records</strong><span>Equipment data will appear here when available.</span></div>}
        </section>
      </div>
    </div>
  );
}
