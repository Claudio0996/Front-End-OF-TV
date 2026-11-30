import { useState } from "react";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import PlayCircleOutlineIcon from "@mui/icons-material/PlayCircleOutline";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteSlide } from "../../../../shared/apiClient";
import useAuth from "../../../auth/hooks/useAuth";
import ui from "../../../../shared/styles/ui.module.css";
import styles from "./SlideItem.module.css";

const STATUS = {
  active: { label: "Ativo", className: ui.badge_active },
  scheduled: { label: "Agendado", className: ui.badge_scheduled },
  expired: { label: "Expirado", className: ui.badge_expired },
};

// A API devolve as datas em ISO UTC (meia-noite do dia escolhido): usar só a parte da data
// evita mostrar o dia anterior em fusos negativos (ex.: UTC-3).
function formatDate(value) {
  if (!value) return "—";
  const iso = typeof value === "string" ? value : new Date(value).toISOString();
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
}

// `reorder` é null quando a reordenação está indisponível (filtro ativo ou papel sem permissão).
// `onEdit` null esconde o botão editar; `canDelete` false esconde o excluir.
export default function SlideItem({ data, position, onEdit = null, canDelete = false, reorder = null }) {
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

  const status = STATUS[data.status] ?? { label: data.status, className: ui.badge_expired };
  const isVideo = data.mediaType === "video";

  return (
    <li className={styles.row}>
      <span className={styles.position}>{position}</span>

      <div className={styles.slide}>
        <div className={styles.thumb}>
          {isVideo ? (
            <video src={data.mediaUrl} autoPlay loop muted playsInline />
          ) : (
            <img src={data.mediaUrl} alt="" loading="lazy" />
          )}
          {isVideo && <PlayCircleOutlineIcon className={styles.thumb_badge} />}
        </div>
        <div className={styles.slide_text}>
          <p className={styles.title} title={data.title}>
            {data.title}
          </p>
          <p className={styles.meta}>{isVideo ? "Vídeo" : "Imagem"}</p>
        </div>
      </div>

      <p className={styles.period}>
        {formatDate(data.startAt)}
        <span className={styles.period_sep}>→</span>
        {formatDate(data.endAt)}
      </p>

      <div className={styles.status}>
        <span className={`${ui.badge} ${status.className}`}>{status.label}</span>
      </div>

      <div className={styles.actions}>
        {isConfirmingDelete ? (
          <div className={styles.confirm} role="group" aria-label="Confirmar exclusão">
            <button
              type="button"
              className={`${ui.btn} ${ui.btn_secondary} ${ui.btn_sm}`}
              disabled={isDeleting}
              onClick={() => setIsConfirmingDelete(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={`${ui.btn} ${ui.btn_danger} ${ui.btn_sm}`}
              disabled={isDeleting}
              autoFocus
              onClick={() => mutate({ token: state.token, id: data._id })}
            >
              {isDeleting ? "Excluindo..." : "Excluir"}
            </button>
          </div>
        ) : (
          <>
            {reorder && (
              <>
                <button
                  type="button"
                  className={ui.icon_btn}
                  aria-label="Mover slide para cima"
                  title="Mover para cima"
                  disabled={reorder.disabled || reorder.isFirst}
                  onClick={reorder.onMoveUp}
                >
                  <ArrowUpwardIcon />
                </button>
                <button
                  type="button"
                  className={ui.icon_btn}
                  aria-label="Mover slide para baixo"
                  title="Mover para baixo"
                  disabled={reorder.disabled || reorder.isLast}
                  onClick={reorder.onMoveDown}
                >
                  <ArrowDownwardIcon />
                </button>
                {(onEdit || canDelete) && <span className={styles.divider} aria-hidden="true" />}
              </>
            )}
            {onEdit && (
              <button
                type="button"
                className={ui.icon_btn}
                aria-label="Editar slide"
                title="Editar"
                onClick={() => onEdit(data)}
              >
                <EditOutlinedIcon />
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                className={`${ui.icon_btn} ${ui.icon_btn_danger}`}
                aria-label="Excluir slide"
                title="Excluir"
                onClick={() => setIsConfirmingDelete(true)}
              >
                <DeleteOutlineOutlinedIcon />
              </button>
            )}
          </>
        )}
      </div>
    </li>
  );
}
