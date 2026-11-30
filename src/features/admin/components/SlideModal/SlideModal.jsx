import { useEffect } from "react";
import CloseIcon from "@mui/icons-material/Close";

import SlideForm from "../SlideForm/SlideForm";
import ui from "../../../../shared/styles/ui.module.css";
import styles from "./SlideModal.module.css";

export default function SlideModal({ mode = "create", slide, onCloseModal }) {
  const isEdit = mode === "edit";

  // Esc fecha o modal.
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCloseModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onCloseModal]);

  return (
    <div className={styles.overlay} onClick={onCloseModal}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="slide-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className={styles.header}>
          <div>
            <h2 id="slide-modal-title" className={styles.title}>
              {isEdit ? "Editar slide" : "Novo slide"}
            </h2>
            <p className={styles.subtitle}>
              {isEdit ? "Altere os dados ou substitua a mídia." : "Envie uma imagem ou vídeo e defina quando exibir."}
            </p>
          </div>
          <button type="button" className={ui.icon_btn} aria-label="Fechar" onClick={onCloseModal}>
            <CloseIcon />
          </button>
        </header>

        <SlideForm slide={isEdit ? slide : null} onFulffiled={onCloseModal} onCancel={onCloseModal} />
      </div>
    </div>
  );
}
