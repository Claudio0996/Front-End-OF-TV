import SlideForm from "../SlideForm/SlideForm";
import styles from "./SlideModal.module.css";

export default function SlideModal({ mode = "create", slide, onCloseModal }) {
  const isEdit = mode === "edit";

  return (
    <div className={styles.modal_overlay} onClick={onCloseModal}>
      <div
        className={styles.modal_container}
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <h2 className={styles.modal_title}>{isEdit ? "Editar Slide" : "Novo Slide"}</h2>
        <SlideForm slide={isEdit ? slide : null} onFulffiled={onCloseModal} />
      </div>
    </div>
  );
}
