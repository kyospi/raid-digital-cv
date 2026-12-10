'use client';

import { MotionConfig } from 'motion/react';
import { ToastProvider } from '../ios/Toast';
import { ContentProvider } from './content';
import { DetailProvider } from './detail';
import { LangProvider } from './lang';
import { ModeProvider } from './mode';
import { PointerProvider } from './Pointer';
import { SmoothScroll } from './SmoothScroll';

export default function Providers({ children }) {
  return (
    <ContentProvider>
      <LangProvider>
        <MotionConfig reducedMotion="user">
          <SmoothScroll>
            <PointerProvider>
              <ModeProvider>
                <ToastProvider>
                  <DetailProvider>{children}</DetailProvider>
                </ToastProvider>
              </ModeProvider>
            </PointerProvider>
          </SmoothScroll>
        </MotionConfig>
      </LangProvider>
    </ContentProvider>
  );
}
