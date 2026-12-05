import {ReactNode, useEffect, useState} from 'react';
import './game-stage.component.css';
import {fitStage, STAGE_HEIGHT, STAGE_WIDTH, StageScaleContext} from './stageScale';

const currentFit = () => fitStage(window.innerWidth, window.innerHeight);

/**
 * A fixed 1600x900 stage scaled as a whole to the largest size that fits the
 * window. Browser zoom changes the window's size in CSS pixels, so zooming
 * rescales the stage instead of squeezing its contents.
 */
export default function GameStage({children}: {children: ReactNode}) {
  const [fit, setFit] = useState(currentFit);

  useEffect(() => {
    const onResize = () => setFit(currentFit());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className='stage-frame'>
      <div
        className='stage'
        style={{
          height: STAGE_HEIGHT,
          left: fit.left,
          top: fit.top,
          transform: `scale(${fit.scale})`,
          width: STAGE_WIDTH,
        }}
      >
        <StageScaleContext.Provider value={fit.scale}>
          {children}
        </StageScaleContext.Provider>
      </div>
    </div>
  );
}
