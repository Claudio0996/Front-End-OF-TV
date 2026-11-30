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

export default function AdminPage() {
  const [filter, setFilter] = useState("all");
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

  const filteredData = filter === "all" ? slides : slides.filter((slide) => slide.status === filter);

  // A API exige a lista completa de IDs, então só dá para reordenar sem filtro.
  const canReorder = can("slide:reorder") && filter === "all";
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
        <FilterSearch filter={filter} onFiltered={selectFilter} />
        <div className={styles.data_container}>
          {isReadOnly && <p>Você tem acesso somente de visualização.</p>}
          {isPending && <p>Buscando Slides...</p>}
          {isError && <p>Erro: {error?.message || "Erro ao buscar slides"}</p>}
          {reorder.isError && <p>Erro ao reordenar: {getApiErrorMessage(reorder.error)}</p>}
          {can("slide:reorder") && filter !== "all" && slides.length > 1 && (
            <p>Remova o filtro para reordenar os slides.</p>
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
