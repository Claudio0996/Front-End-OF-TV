import styles from "./ImageUploader.module.css";
import { MEDIA_ACCEPT_ATTRIBUTE } from "../../../../shared/media";

// `onChangeFile(file)` deve retornar false quando o arquivo for rejeitado; aí o input é limpo,
// para o arquivo inválido não continuar selecionado.

export function ImageUploader({ fileUrl, fileType, onChangeFile, required = true }) {
  let content;

  if (fileUrl && fileType?.startsWith("image")) {
    content = <img src={fileUrl} className={styles.image_preview} alt="Imagem a ser publicada" />;
  } else if (!fileUrl) {
    content = <p>Clique aqui para fazer upload de imagem</p>;
  } else {
    content = <video src={fileUrl} autoPlay muted loop></video>;
  }
  return (
    <label htmlFor="image" className={styles.image_container}>
      Slide
      <div className={styles.image}>{content}</div>
      <input
        type="file"
        name="image"
        id="image"
        className={styles.image_hidden}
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
