import { useState } from "react";
import styles from "./SlideItem.module.css";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteSlide } from "../../../../shared/apiClient";
import useAuth from "../../../auth/hooks/useAuth";

const STATUS_LABELS = {
  active: "Ativo",
  scheduled: "Agendado",
  expired: "Expirado",
};

// `reorder` é null quando a reordenação está indisponível (filtro ativo ou papel sem permissão).
// `onEdit` null esconde o botão editar; `canDelete` false esconde o excluir.
export default function SlideItem({ data, onEdit = null, canDelete = false, reorder = null }) {
  const { state } = useAuth();
  const queryClient = useQueryClient();
  // Excluir é feito em dois cliques: o primeiro pede confirmação na própria linha.
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const { mutate, isPending: isDeleting } = useMutation({
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slides"], exact: false });
    },
    onError: () => {
      setIsConfirmingDelete(false);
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
        <span className={`${styles.info_container_status} ${styles[data.status]}`}>
          {STATUS_LABELS[data.status] ?? data.status}
        </span>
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
        {canDelete && !isConfirmingDelete && (
          <button
            className={styles.info_container_right_exclude}
            aria-label="Excluir slide"
            onClick={() => {
              setIsConfirmingDelete(true);
            }}
          >
            <DeleteOutlineOutlinedIcon />
          </button>
        )}
        {canDelete && isConfirmingDelete && (
          <div className={styles.confirm_container} role="group" aria-label="Confirmar exclusão">
            <span className={styles.confirm_text}>Excluir?</span>
            <button
              className={styles.confirm_cancel}
              disabled={isDeleting}
              onClick={() => {
                setIsConfirmingDelete(false);
              }}
            >
              Cancelar
            </button>
            <button
              className={styles.confirm_delete}
              disabled={isDeleting}
              autoFocus
              onClick={() => {
                mutate({ token: state.token, id: data._id });
              }}
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </button>
          </div>
        )}
      </section>
    </li>
  );
}
