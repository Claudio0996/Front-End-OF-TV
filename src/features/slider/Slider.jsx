import { useState, useEffect, useCallback } from "react";

import { syncMediaCache } from "../../shared/mediaCache.js";
import styles from "./Slider.module.css";

// Imagens ficam na tela por um tempo fixo; vídeos ficam até terminar (evento `ended`).
const IMAGE_DURATION_MS = 15000;

export default function Slider({ slides }) {
  // Contador que só cresce: o slide ativo é `position % length`. Usar um contador (e não o
  // índice) garante que o vídeo reinicie mesmo quando a lista tem um único slide.
  const [position, setPosition] = useState(0);

  const length = slides.length;
  const activeSlide = length ? slides[position % length] : null;
  const isVideo = activeSlide?.mediaType === "video";
  // Depende da URL (não do objeto) para um refetch da lista não reiniciar o tempo da imagem.
  const activeUrl = activeSlide?.mediaUrl;

  // Lista de mídias como string: só reenvia ao service worker quando os slides mudam de fato.
  const mediaUrls = slides.map((slide) => slide.mediaUrl).filter(Boolean).join("\n");

  useEffect(() => {
    if (mediaUrls) {
      syncMediaCache(mediaUrls.split("\n"));
    }
  }, [mediaUrls]);

  const goToNext = useCallback(() => setPosition((prev) => prev + 1), []);

  useEffect(() => {
    if (!activeUrl || isVideo) {
      return;
    }
    const timer = setTimeout(goToNext, IMAGE_DURATION_MS);

    return () => clearTimeout(timer);
  }, [activeUrl, isVideo, position, goToNext]);

  if (!activeSlide) {
    return <p style={{ textAlign: "center" }}>Não há slides para mostrar no momento</p>;
  }

  if (isVideo) {
    return (
      <video
        key={position}
        src={activeSlide.mediaUrl}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={goToNext}
        onError={goToNext}
        className={styles.content}
      ></video>
    );
  }

  return <img src={activeSlide.mediaUrl} alt="Slide ativo" className={styles.content} />;
}
