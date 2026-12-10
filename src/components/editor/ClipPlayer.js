'use client';

import { useEffect, useRef, useState } from 'react';
import { externalProps, safeUrl } from '@/lib/url';
import { safePlay } from '@/lib/video';
import Icon from '../ios/Icon';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';

// Pemutar klip di dalam sheet. Video baru ada (dan baru diunduh) setelah kartunya
// diketuk. Mulai berjalan tanpa suara; suara dan jeda dikendalikan dua tombolnya.
export default function ClipPlayer({ work }) {
  const { t } = useLang();
  const { ui } = useContent();
  const video = useRef(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setMuted(true);
    safePlay(video.current);
  }, [work.id]);

  const toggle = () => {
    if (playing) video.current?.pause();
    else safePlay(video.current);
  };

  return (
    <>
      <div className="player">
        <video
          ref={video}
          src={work.src}
          poster={work.poster}
          muted={muted}
          playsInline
          loop
          preload="none"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        />
        <button id="clip-toggle" className="play-toggle" type="button" aria-label={t(playing ? ui.videoPause : ui.videoPlay)} onClick={toggle}>
          <Icon name={playing ? 'pause' : 'play-solid'} size={20} />
        </button>
      </div>
      {work.desc ? <p className="sheet__text">{t(work.desc)}</p> : null}
      <div className="sheet__actions">
        <button id="clip-sound" className="btn" type="button" aria-pressed={!muted} onClick={() => setMuted((value) => !value)}>
          {t(muted ? ui.workPlaySound : ui.workMute)}
        </button>
        {work.link ? (
          <a className="btn btn--plain" href={safeUrl(work.link)} {...externalProps(work.link)}>
            {t(ui.workOpenLink)}<Icon name="arrow-up-right" size={18} />
          </a>
        ) : null}
      </div>
    </>
  );
}
