import { useState } from "react";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import SlideshowOutlinedIcon from "@mui/icons-material/SlideshowOutlined";
import SearchOffOutlinedIcon from "@mui/icons-material/SearchOffOutlined";
import AddIcon from "@mui/icons-material/Add";

import useSlides from "./hooks/useSlides";
import useReorderSlides from "./hooks/useReorderSlides";
import { getApiErrorMessage } from "../../shared/apiClient";
import useAuth from "../auth/hooks/useAuth";

import ui from "../../shared/styles/ui.module.css";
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

  const openCreateModal = () => setModal({ mode: "create" });
  const openEditModal = (slide) => setModal({ mode: "edit", slide });
  const closeModal = () => setModal(null);

  const counts = { all: slides.length, active: 0, scheduled: 0, expired: 0 };
  for (const slide of slides) {
    if (slide.status in counts) counts[slide.status] += 1;
  }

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

  const clearFilters = () => {
    setFilter("all");
    setSearch("");
  };

  let body;
  if (isPending) {
    body = (
      <div className={styles.skeleton} aria-busy="true" aria-label="Carregando slides">
        {[0, 1, 2].map((i) => (
          <div key={i} className={styles.skeleton_row}>
            <span className={styles.skeleton_thumb} />
            <span className={styles.skeleton_line} />
          </div>
        ))}
      </div>
    );
  } else if (isError) {
    body = (
      <div className={ui.empty}>
        <ErrorOutlineIcon />
        <p className={ui.empty_title}>Não foi possível carregar os slides</p>
        <p>{error?.message || "Tente novamente em instantes."}</p>
      </div>
    );
  } else if (slides.length === 0) {
    body = (
      <div className={ui.empty}>
        <SlideshowOutlinedIcon />
        <p className={ui.empty_title}>Nenhum slide cadastrado</p>
        <p>Os slides cadastrados aparecem aqui e são exibidos na TV durante o período definido.</p>
        {canCreate && (
          <button
            type="button"
            className={`${ui.btn} ${ui.btn_primary} ${styles.empty_action}`}
            onClick={openCreateModal}
          >
            <AddIcon />
            Cadastrar primeiro slide
          </button>
        )}
      </div>
    );
  } else if (filteredData.length === 0) {
    body = (
      <div className={ui.empty}>
        <SearchOffOutlinedIcon />
        <p className={ui.empty_title}>Nenhum slide encontrado</p>
        <p>Nenhum slide corresponde à busca ou ao filtro selecionado.</p>
        <button
          type="button"
          className={`${ui.btn} ${ui.btn_secondary} ${styles.empty_action}`}
          onClick={clearFilters}
        >
          Limpar filtros
        </button>
      </div>
    );
  } else {
    body = (
      <SlideList
        slides={filteredData}
        onEdit={canEdit ? openEditModal : null}
        canDelete={canDelete}
        canReorder={canReorder}
        isReordering={reorder.isPending}
        onMove={moveSlide}
      />
    );
  }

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

      <div className={styles.page}>
        <Header totalSlides={slides.length} onOpenModal={openCreateModal} canCreate={canCreate} />

        <FilterSearch
          filter={filter}
          onFiltered={setFilter}
          search={search}
          onSearch={setSearch}
          counts={counts}
        />

        {isReadOnly && (
          <p className={ui.notice}>
            <InfoOutlinedIcon />
            Você tem acesso somente de visualização.
          </p>
        )}
        {reorder.isError && (
          <p className={`${ui.notice} ${ui.notice_error}`}>
            <ErrorOutlineIcon />
            Erro ao reordenar: {getApiErrorMessage(reorder.error)}
          </p>
        )}
        {can("slide:reorder") && isFiltering && slides.length > 1 && (
          <p className={ui.notice}>
            <InfoOutlinedIcon />
            Para mudar a ordem de exibição, remova o filtro e a busca.
          </p>
        )}

        <section className={ui.card}>{body}</section>
      </div>
    </>
  );
}
