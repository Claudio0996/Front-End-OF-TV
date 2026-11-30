import styles from "./FilterSearch.module.css";

const TABS = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Ativos" },
  { value: "scheduled", label: "Agendados" },
  { value: "expired", label: "Expirados" },
];

// `counts` = { all, active, scheduled, expired }
export default function FilterSearch({ filter, onFiltered, search, onSearch, counts = {} }) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.tabs} role="tablist" aria-label="Filtrar por status">
        {TABS.map((tab) => {
          const isActive = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`${styles.tab} ${isActive ? styles.tab_active : ""}`}
              onClick={() => onFiltered(tab.value)}
            >
              {tab.label}
              <span className={styles.tab_count}>{counts[tab.value] ?? 0}</span>
            </button>
          );
        })}
      </div>

      <input
        type="search"
        placeholder="Buscar por título..."
        aria-label="Buscar slides por título"
        className={styles.search}
        value={search}
        onChange={(e) => onSearch(e.target.value)}
      />
    </div>
  );
}
