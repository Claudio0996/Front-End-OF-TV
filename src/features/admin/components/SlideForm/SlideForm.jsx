import { useState } from "react";
import { ImageUploader } from "../ImageUploader/ImageUploader";
import styles from "./SlideForm.module.css";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSlide, updateSlide, getApiErrorMessage } from "../../../../shared/apiClient";
import useAuth from "../../../auth/hooks/useAuth";
import { getMediaType, validateMediaFile } from "../../../../shared/media";

// <input type="date"> só aceita "YYYY-MM-DD"; usa a data local (toISOString seria UTC).
function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Datas salvas vêm da API em ISO UTC (o "YYYY-MM-DD" enviado vira meia-noite UTC).
// Pegar a parte da data direto evita voltar um dia em fusos negativos (ex.: UTC-3).
function isoToDateInputValue(iso) {
  return typeof iso === "string" ? iso.slice(0, 10) : toDateInputValue(new Date(iso));
}

// slide === null → modo criação; slide preenchido → modo edição.
export default function SlideForm({ slide = null, onFulffiled }) {
  const isEdit = Boolean(slide);
  const { state } = useAuth();
  const queryClient = useQueryClient();
  const [file, setFile] = useState(null);
  const [formError, setFormError] = useState("");

  const { mutate, isPending, isError, error } = useMutation({
    mutationFn: isEdit ? updateSlide : createSlide,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["slides"] });
      onFulffiled();
    },
  });

  function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    // Na criação o arquivo é obrigatório; na edição, só valida se um novo foi escolhido.
    if (!isEdit || file) {
      const fileError = validateMediaFile(file);
      if (fileError) {
        setFormError(fileError);
        return;
      }
    }

    const fd = new FormData(e.target);

    if (fd.get("startAt") > fd.get("endAt")) {
      setFormError("A data inicial não pode ser depois da data final");
      return;
    }

    if (file) {
      // Mesmo mapeamento que o backend usa para cruzar com o conteúdo real do arquivo.
      fd.append("mediaType", getMediaType(file));
    } else {
      // Sem arquivo novo, `mediaType` também não é enviado: a mídia atual e o tipo dela ficam como estão.
      // Input de arquivo vazio ainda gera uma entrada "image" sem conteúdo,
      // que o backend rejeitaria como tipo não permitido.
      fd.delete("image");
    }

    if (isEdit) {
      mutate({ token: state.token, id: slide._id, formData: fd });
    } else {
      mutate({ token: state.token, formData: fd });
    }
  }

  // Preview: arquivo novo escolhido > mídia atual do slide (edição) > vazio.
  const previewUrl = file ? URL.createObjectURL(file) : (slide?.mediaUrl ?? null);
  const previewType = file ? file.type : (slide?.mediaType ?? null);

  const today = toDateInputValue(new Date());

  // Valida já na escolha do arquivo; arquivo recusado não fica selecionado.
  function handleFileChange(selectedFile) {
    if (!selectedFile) {
      setFile(null);
      return true;
    }

    const fileError = validateMediaFile(selectedFile);
    if (fileError) {
      setFormError(fileError);
      setFile(null);
      return false;
    }

    setFormError("");
    setFile(selectedFile);
    return true;
  }

  return (
    <form className={styles.form_container} onSubmit={handleSubmit}>
      <label className={styles.form_input_container} htmlFor="title">
        Título
        <input
          className={styles.form_input}
          type="text"
          id="title"
          name="title"
          defaultValue={slide?.title ?? ""}
          required
        />
      </label>

      <ImageUploader onChangeFile={handleFileChange} fileUrl={previewUrl} fileType={previewType} required={!isEdit} />
      {isEdit && !file && <p>Clique na mídia para substituí-la, ou deixe como está.</p>}

      <div className={styles.form_input_container_dates}>
        <label className={styles.form_input_container}>
          Data inicial
          <input
            type="date"
            defaultValue={slide ? isoToDateInputValue(slide.startAt) : today}
            className={styles.form_input}
            name="startAt"
            required
          />
        </label>
        <label className={styles.form_input_container}>
          Data final
          <input
            type="date"
            defaultValue={slide ? isoToDateInputValue(slide.endAt) : today}
            className={styles.form_input}
            name="endAt"
            required
          />
        </label>
      </div>
      <button disabled={isPending}>{isPending ? "Enviando..." : isEdit ? "Salvar alterações" : "Cadastar"}</button>
      {formError && <p>{formError}</p>}
      {isError && <p>{getApiErrorMessage(error)}</p>}
    </form>
  );
}
