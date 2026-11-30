import AddIcon from "@mui/icons-material/Add";
import ui from "../../../../shared/styles/ui.module.css";

export default function Header({ totalSlides = 0, onOpenModal, canCreate = false }) {
  const countLabel = totalSlides === 1 ? "1 slide cadastrado" : `${totalSlides} slides cadastrados`;

  return (
    <header className={ui.page_header}>
      <div>
        <h1 className={ui.page_title}>Slides</h1>
        <p className={ui.page_subtitle}>Gerencie o que é exibido na TV · {countLabel}</p>
      </div>

      {canCreate && (
        <div className={ui.page_actions}>
          <button type="button" className={`${ui.btn} ${ui.btn_primary}`} onClick={onOpenModal}>
            <AddIcon />
            Novo slide
          </button>
        </div>
      )}
    </header>
  );
}
