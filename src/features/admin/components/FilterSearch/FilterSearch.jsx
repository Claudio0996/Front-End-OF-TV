import styles from "./FilterSearch.module.css";

export default function FilterSearch({ filter, onFiltered, search, onSearch }) {
  return (
    <div className={styles.search_container}>
      <input
        type="search"
        placeholder="Buscar por título..."
        aria-label="Buscar slides por título"
        className={styles.search_input}
        value={search}
        onChange={(e) => {
          onSearch(e.target.value);
        }}
      />
      <select
        className={styles.search_select}
        aria-label="Filtrar por status"
        value={filter}
        onChange={(e) => {
          onFiltered(e.target.value);
        }}
      >
        <option value="all">Todos</option>
        <option value="active">Ativos</option>
        <option value="scheduled">Agendados</option>
        <option value="expired">Expirados</option>
      </select>
    </div>
  );
}
