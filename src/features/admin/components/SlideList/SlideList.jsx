import SlideItem from "../SlideItem/SlideItem";

import styles from "./SlideList.module.css";

export default function SlideList({
  slides,
  onEdit = null,
  canDelete = false,
  canReorder = false,
  isReordering = false,
  onMove,
}) {
  return (
    <div className={styles.table}>
      <div className={styles.head} aria-hidden="true">
        <span>#</span>
        <span>Slide</span>
        <span>Período de exibição</span>
        <span>Status</span>
        <span className={styles.head_actions}>Ações</span>
      </div>
      <ul className={styles.list}>
        {slides.map((item, index) => (
          <SlideItem
            key={item._id}
            data={item}
            position={index + 1}
            onEdit={onEdit}
            canDelete={canDelete}
            reorder={
              canReorder
                ? {
                    isFirst: index === 0,
                    isLast: index === slides.length - 1,
                    disabled: isReordering,
                    onMoveUp: () => onMove(index, -1),
                    onMoveDown: () => onMove(index, 1),
                  }
                : null
            }
          />
        ))}
      </ul>
    </div>
  );
}
