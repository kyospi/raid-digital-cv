'use client';

import Icon from '../ios/Icon';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import { useVisibleVideo } from '../shared/useVisibleVideo';

// Bingkai iPhone berisi reel. Video hanya berjalan selama bingkainya terlihat dan
// bagiannya belum tertutup; tombol di sudut menjeda/memutar (shared/useVisibleVideo.js).
export default function Phone({ src, poster }) {
  const { t } = useLang();
  const { ui } = useContent();
  const { video, playing, toggle, events } = useVisibleVideo({ threshold: 0.4, key: src });

  return (
    <div className="phone">
      <div className="phone__screen">
        <video ref={video} src={src} poster={poster} muted playsInline loop preload="none" tabIndex={-1} {...events} />
      </div>
      <i className="phone__island" aria-hidden="true" />
      <button id="reel-toggle" className="play-toggle" type="button" aria-label={t(playing ? ui.videoPause : ui.videoPlay)} onClick={toggle}>
        <Icon name={playing ? 'pause' : 'play-solid'} size={20} />
      </button>
    </div>
  );
}
