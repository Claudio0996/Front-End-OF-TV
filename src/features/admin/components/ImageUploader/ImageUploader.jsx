import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import styles from "./ImageUploader.module.css";
import { MEDIA_ACCEPT_ATTRIBUTE } from "../../../../shared/media";

// `onChangeFile(file)` deve retornar false quando o arquivo for rejeitado; aí o input é limpo,
// para o arquivo inválido não continuar selecionado.

export function ImageUploader({ fileUrl, fileType, onChangeFile, required = true }) {
  let content;

  if (fileUrl && fileType?.startsWith("image")) {
    content = <img src={fileUrl} className={styles.preview} alt="Imagem a ser publicada" />;
  } else if (!fileUrl) {
    content = (
      <div className={styles.placeholder}>
        <CloudUploadOutlinedIcon />
        <span className={styles.placeholder_title}>Clique para enviar uma mídia</span>
        <span className={styles.placeholder_hint}>Imagem ou vídeo · formato 16:9 recomendado</span>
      </div>
    );
  } else {
    content = <video src={fileUrl} className={styles.preview} autoPlay muted loop playsInline></video>;
  }

  return (
    <label htmlFor="image" className={styles.container}>
      Mídia
      <div className={`${styles.dropzone} ${fileUrl ? styles.dropzone_filled : ""}`}>{content}</div>
      <input
        type="file"
        name="image"
        id="image"
        className={styles.hidden}
        required={required}
        accept={MEDIA_ACCEPT_ATTRIBUTE}
        onChange={(e) => {
          const file = e.target.files[0];
          const accepted = onChangeFile(file ?? null);
          if (accepted === false) {
            e.target.value = "";
          }
        }}
      />
    </label>
  );
}
