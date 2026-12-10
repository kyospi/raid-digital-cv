'use client';

import { useState } from 'react';
import Morph from '../ios/Morph';
import Reveal from '../ios/Reveal';
import Segmented from '../ios/Segmented';
import { useContent } from '../providers/content';
import { useLang } from '../providers/lang';
import Section from '../shared/Section';

const pad = (n) => String(n).padStart(2, '0');

// Di balik layar: game yang digarap (ikon + status) dan alur kerja per jenis karya
// (video pendek, animasi 3D). Kartu alur kerja berubah bentuk saat jenisnya diganti.
export default function Studio() {
  const content = useContent();
  const { t } = useLang();
  const { ui } = content;
  const { games, workflows } = content.editor;
  const [picked, setPicked] = useState(workflows[0]?.id);
  const flow = workflows.find((item) => item.id === picked) ?? workflows[0];
  const tabbed = workflows.length > 1;

  return (
    <Section id="studio" title={t(ui.studioTitle)} className="section--alt studio">
      <div className="studio__grid">
        {games.length ? (
          <Reveal as="article" className="card studio__card">
            <h3 className="card__label">{t(ui.gamesTitle)}</h3>
            <ul className="game-grid">
              {games.map((game) => (
                <li className="game" data-game={game.id} data-status={game.status} key={game.id}>
                  <span className="game__art" data-art={game.art ? '' : undefined} aria-hidden="true">
                    {game.art ? <img src={game.art} alt="" loading="lazy" decoding="async" width="96" height="96" /> : game.name[0]}
                  </span>
                  <span className="game__text">
                    <span className="game__name">{game.name}</span>
                    <span className="game__status">{t(game.status === 'live' ? ui.statusLive : ui.statusUpcoming)}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
        {flow ? (
          <Reveal as="article" className="card studio__card" delay={0.05}>
            <div className="studio__head">
              <h3 className="card__label">{t(ui.pipelineTitle)}</h3>
              {tabbed ? (
                <Segmented
                  id="flow-tabs"
                  kind="tabs"
                  label={t(ui.workflowPick)}
                  value={flow.id}
                  onChange={setPicked}
                  options={workflows.map((item) => ({ value: item.id, label: t(item.name), id: `flow-tab-${item.id}`, controls: 'flow-panel' }))}
                />
              ) : null}
            </div>
            <Morph>
              <div
                id="flow-panel"
                data-flow={flow.id}
                role={tabbed ? 'tabpanel' : undefined}
                aria-labelledby={tabbed ? `flow-tab-${flow.id}` : undefined}
                tabIndex={tabbed ? 0 : undefined}
              >
                <ol className="flow stagger" key={flow.id}>
                  {flow.steps.map((step, i) => (
                    <li key={step.id} style={{ '--i': i }}>
                      <span className="flow__no">{pad(i + 1)}</span>
                      <span className="flow__name">{t(step.name)}</span>
                      {step.note ? <span className="flow__note">{t(step.note)}</span> : null}
                    </li>
                  ))}
                </ol>
              </div>
            </Morph>
          </Reveal>
        ) : null}
      </div>
    </Section>
  );
}
