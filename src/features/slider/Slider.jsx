import { useState, useEffect, useCallback } from "react";

import { syncMediaCache } from "../../shared/mediaCache.js";
import styles from "./Slider.module.css";

// Todo conteúdo (imagem ou vídeo) fica na tela pelo mesmo tempo. O vídeo toca uma vez,
// sem loop, e congela no último quadro até o tempo acabar.
const SLIDE_DURATION_MS = 15000;

export default function Slider({ slides }) {
  // `current` só cresce: o slide ativo é `current % length`. Usar um contador (e não o
  // índice) garante que o vídeo reinicie mesmo quando a lista tem um único slide.
  // `previous` mantém o slide anterior montado por baixo enquanto o novo faz o fade-in.
  const [positions, setPositions] = useState({ current: 0, previous: null });
  const { current, previous } = positions;

  const length = slides.length;
  const activeSlide = length ? slides[current % length] : null;
  const previousSlide = length && previous !== null ? slides[previous % length] : null;
  // Depende da URL (não do objeto) para um refetch da lista não reiniciar o tempo do slide.
  const activeUrl = activeSlide?.mediaUrl;

  // Lista de mídias como string: só reenvia ao service worker quando os slides mudam de fato.
  const mediaUrls = slides.map((slide) => slide.mediaUrl).filter(Boolean).join("\n");

  useEffect(() => {
    if (mediaUrls) {
      syncMediaCache(mediaUrls.split("\n"));
    }
  }, [mediaUrls]);

  const goToNext = useCallback(
    // Se um fade ainda está rodando (ex.: vídeo novo deu erro), o slide visível por baixo
    // continua sendo o `previous`; trocá-lo pelo slide com erro deixaria a tela vazia.
    () =>
      setPositions((prev) => ({
        current: prev.current + 1,
        previous: prev.previous ?? prev.current,
      })),
    [],
  );

  const finishTransition = useCallback(
    () => setPositions((prev) => ({ ...prev, previous: null })),
    [],
  );

  useEffect(() => {
    if (!activeUrl) {
      return;
    }
    const timer = setTimeout(goToNext, SLIDE_DURATION_MS);

    return () => clearTimeout(timer);
  }, [activeUrl, current, goToNext]);

  if (!activeSlide) {
    return <p style={{ textAlign: "center" }}>Não há slides para mostrar no momento</p>;
  }

  return (
    <div className={styles.stage}>
      {previousSlide && (
        <SlideMedia key={previous} slide={previousSlide} className={styles.layer} alt="" />
      )}
      <SlideMedia
        key={current}
        slide={activeSlide}
        // Sem slide anterior (primeiro da sessão) não há o que esmaecer: aparece direto.
        className={previousSlide ? `${styles.layer} ${styles.entering}` : styles.layer}
        onAnimationEnd={finishTransition}
        onError={goToNext}
      />
    </div>
  );
}

function SlideMedia({ slide, className, onAnimationEnd, onError, alt = "Slide ativo" }) {
  if (slide.mediaType === "video") {
    return (
      <video
        src={slide.mediaUrl}
        autoPlay
        muted
        playsInline
        preload="auto"
        onAnimationEnd={onAnimationEnd}
        onError={onError}
        className={className}
      ></video>
    );
  }

  return (
    <img
      src={slide.mediaUrl}
      alt={alt}
      onAnimationEnd={onAnimationEnd}
      className={className}
    />
  );
}
