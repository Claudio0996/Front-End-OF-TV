import styles from "./SlideItem.module.css";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSlide } from "../../../../shared/apiClient";
import useAuth from "../../../auth/hooks/useAuth";

// `reorder` é null quando a reordenação está indisponível (filtro ativo ou papel sem permissão).
// `onEdit` null esconde o botão editar; `canDelete` false esconde o excluir.
export default function SlideItem({ data, onEdit = null, canDelete = false, reorder = null }) {
  const { state } = useAuth();
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slides"], exact: false });
    },
    mutationFn: deleteSlide,
  });

  return (
    <li className={styles.info_container}>
      <section className={styles.info_container_left}>
        {data.mediaType === "video" ? (
          <video src={data.mediaUrl} autoPlay loop muted className={styles.info_container_left_1} />
        ) : (
          <img className={styles.info_container_left_1} src={data.mediaUrl} />
        )}

        <div className={styles.info_container_left_2}>
          <div className={styles.left_container_title}>
            <p>{data.title}</p>
          </div>
        </div>
      </section>
      <section className={styles.info_container_right}>
        <span className={`${styles.info_container_status} ${styles[data.status]}`}>{data.status}</span>
        {reorder && (
          <div className={styles.info_container_right_move}>
            <button
              className={styles.info_container_right_move_button}
              aria-label="Mover slide para cima"
              disabled={reorder.disabled || reorder.isFirst}
              onClick={reorder.onMoveUp}
            >
              <ArrowUpwardIcon fontSize="small" />
            </button>
            <button
              className={styles.info_container_right_move_button}
              aria-label="Mover slide para baixo"
              disabled={reorder.disabled || reorder.isLast}
              onClick={reorder.onMoveDown}
            >
              <ArrowDownwardIcon fontSize="small" />
            </button>
          </div>
        )}
        {onEdit && (
          <button
            className={styles.info_container_right_edit}
            aria-label="Editar slide"
            onClick={() => {
              onEdit(data);
            }}
          >
            <EditOutlinedIcon />
          </button>
        )}
        {canDelete && (
          <button
            className={styles.info_container_right_exclude}
            aria-label="Excluir slide"
            onClick={() => {
              mutate({ token: state.token, id: data._id });
            }}
          >
            <DeleteOutlineOutlinedIcon />
          </button>
        )}
      </section>
    </li>
  );
}
