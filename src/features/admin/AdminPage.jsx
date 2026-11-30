import { useState } from "react";
import useSlides from "./hooks/useSlides";
import useReorderSlides from "./hooks/useReorderSlides";
import { getApiErrorMessage } from "../../shared/apiClient";
import useAuth from "../auth/hooks/useAuth";

import styles from "./AdminPage.module.css";
import Header from "./components/Header/Header";
import FilterSearch from "./components/FilterSearch/FilterSearch";
import SlideList from "./components/SlideList/SlideList";
import SlideModal from "./components/SlideModal/SlideModal";

// Busca sem diferenciar maiúsculas nem acentos ("promoção" acha "Promocao").
function normalizeText(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export default function AdminPage() {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  // null | { mode: "create" } | { mode: "edit", slide }
  const [modal, setModal] = useState(null);
  const { slides, isPending, isError, error } = useSlides();
  const { can } = useAuth();
  const canCreate = can("slide:create");
  const canEdit = can("slide:edit");
  const canDelete = can("slide:delete");
  const isReadOnly = !canCreate && !canEdit && !canDelete && !can("slide:reorder");

  const selectFilter = (value) => {
    setFilter((prev) => (prev === value ? "all" : value));
  };

  const openCreateModal = () => {
    setModal({ mode: "create" });
  };

  const openEditModal = (slide) => {
    setModal({ mode: "edit", slide });
  };

  const closeModal = () => {
    setModal(null);
  };

  const searchTerm = normalizeText(search.trim());
  const filteredData = slides.filter((slide) => {
    const matchesStatus = filter === "all" || slide.status === filter;
    const matchesSearch = !searchTerm || normalizeText(slide.title ?? "").includes(searchTerm);
    return matchesStatus && matchesSearch;
  });
  const isFiltering = filter !== "all" || searchTerm !== "";

  // A API exige a lista completa de IDs, então só dá para reordenar sem filtro nem busca.
  const canReorder = can("slide:reorder") && !isFiltering;
  const reorder = useReorderSlides();

  const moveSlide = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= slides.length) {
      return;
    }

    const orderedIds = slides.map((slide) => slide._id);
    [orderedIds[index], orderedIds[target]] = [orderedIds[target], orderedIds[index]];

    reorder.mutate(orderedIds);
  };

  return (
    <>
      {modal && (
        <SlideModal
          key={modal.slide?._id ?? "create"}
          mode={modal.mode}
          slide={modal.slide}
          onCloseModal={closeModal}
        />
      )}
      <section className={styles.container}>
        <Header
          totalSlides={slides.length}
          onOpenModal={openCreateModal}
          canCreate={canCreate}
          canManageUsers={can("users:manage")}
        />
        <FilterSearch filter={filter} onFiltered={selectFilter} search={search} onSearch={setSearch} />
        <div className={styles.data_container}>
          {isReadOnly && <p>Você tem acesso somente de visualização.</p>}
          {isPending && <p>Buscando Slides...</p>}
          {isError && <p>Erro: {error?.message || "Erro ao buscar slides"}</p>}
          {reorder.isError && <p>Erro ao reordenar: {getApiErrorMessage(reorder.error)}</p>}
          {can("slide:reorder") && isFiltering && slides.length > 1 && (
            <p>Remova o filtro e a busca para reordenar os slides.</p>
          )}
          {!isError && slides.length > 0 && filteredData.length === 0 && (
            <p>Nenhum slide encontrado com esses critérios.</p>
          )}
          {!isError && slides.length === 0 ? (
            <p>Não ha slides cadastrados</p>
          ) : (
            <SlideList
              slides={filteredData}
              onEdit={canEdit ? openEditModal : null}
              canDelete={canDelete}
              canReorder={canReorder}
              isReordering={reorder.isPending}
              onMove={moveSlide}
            />
          )}
        </div>
      </section>
    </>
  );
}
