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
    <ul className={styles.list_container}>
      {slides.map((item, index) => {
        return (
          <SlideItem
            key={item._id}
            data={item}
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
        );
      })}
    </ul>
  );
}
