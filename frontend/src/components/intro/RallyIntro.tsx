import React, { useRef, useState, useEffect } from 'react';
import { Volume2, VolumeX, RotateCcw, FastForward } from 'lucide-react';
import { RallyWordmark } from './RallyWordmark';
import { PingPongBall } from './PingPongBall';
import { useRallyIntroTimeline } from './useRallyIntroTimeline';
import { soundFx } from './soundEffects';
import { BRAND_FONTS, COLOR_COMBOS } from './intro.constants';
import type { RallyIntroProps, BallColorMode, HollowMode } from './intro.types';

export const RallyIntro: React.FC<RallyIntroProps> = ({
  onComplete,
  autoStart = true,
  defaultSoundEnabled = true,
  showControls = true,
  loop = false,
  defaultBallColorMode = 'dynamic',
  defaultHollowMode = 'base-only',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const overlayBgRef = useRef<HTMLDivElement>(null);
  const wordmarkSvgRef = useRef<SVGSVGElement>(null);
  const rallyRef = useRef<SVGGElement>(null);
  const baseRef = useRef<SVGGElement>(null);
  const comRef = useRef<SVGGElement>(null);
  const ballRef = useRef<HTMLDivElement>(null);
  const ballShadowRef = useRef<HTMLDivElement>(null);
  const ball2Ref = useRef<HTMLDivElement>(null);
  const ball2ShadowRef = useRef<HTMLDivElement>(null);
  const splitBridgeRef = useRef<SVGSVGElement>(null);

  const [soundActive, setSoundActive] = useState(defaultSoundEnabled);
  const [selectedFontIndex, setSelectedFontIndex] = useState(0);
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [ballColorMode, setBallColorMode] = useState<BallColorMode>(defaultBallColorMode);
  const [hollowMode, setHollowMode] = useState<HollowMode>(defaultHollowMode);
  const activeFont = BRAND_FONTS[selectedFontIndex];
  const activeColor = COLOR_COMBOS[selectedColorIndex];

  useEffect(() => {
    soundFx.enabled = soundActive;
  }, [soundActive]);

  const { stage, isCompleted, play, skip } = useRallyIntroTimeline({
    refs: {
      containerRef,
      overlayBgRef,
      wordmarkSvgRef,
      rallyRef,
      baseRef,
      comRef,
      ballRef,
      ballShadowRef,
      ball2Ref,
      ball2ShadowRef,
      splitBridgeRef,
    },
    onComplete,
    autoStart,
    loop,
    colorCombo: activeColor,
    ballColorMode,
    hollowMode,
  });

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') {
        play();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [play]);

  const handleToggleBallColorMode = (mode: BallColorMode) => {
    setBallColorMode(mode);
    requestAnimationFrame(() => {
      setTimeout(() => {
        play();
      }, 30);
    });
  };

  const handleToggleHollowMode = (mode: HollowMode) => {
    setHollowMode(mode);
    requestAnimationFrame(() => {
      setTimeout(() => {
        play();
      }, 30);
    });
  };

  const handleSelectFont = (index: number) => {
    setSelectedFontIndex(index);
    requestAnimationFrame(() => {
      setTimeout(() => {
        play();
      }, 60);
    });
  };

  const handleSelectColor = (index: number) => {
    setSelectedColorIndex(index);
    requestAnimationFrame(() => {
      setTimeout(() => {
        play();
      }, 30);
    });
  };

  const toggleSound = () => {
    setSoundActive((prev) => {
      const next = !prev;
      soundFx.enabled = next;
      if (next) soundFx.playBallHit(1.0);
      return next;
    });
  };

  return (
    <div
      className="rally-intro-viewport"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'transparent',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: '1200px',
        overflow: 'hidden',
        pointerEvents: 'auto',
      }}
    >
      {/* Dedicated white backdrop layer that fades independently when revealing the workspace */}
      <div
        ref={overlayBgRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#FFFFFF',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      />

      {/* Top Left Mode Controls (Ball Color + Hollow Mode) */}
      {showControls && (
        <div
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 8,
            zIndex: 100,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 5px',
              borderRadius: 9999,
              backgroundColor: '#F8F9FC',
              border: '1px solid #EAEBF0',
              boxShadow: '0 2px 10px rgba(9, 3, 25, 0.05)',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#94A3B8',
                paddingLeft: 8,
                paddingRight: 4,
                whiteSpace: 'nowrap',
              }}
            >
              Ball:
            </span>
            {(
              [
                { id: 'dynamic', label: 'Color Sync' },
                { id: 'static', label: 'Stagnant Pink' },
              ] as const
            ).map((opt) => {
              const active = ballColorMode === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleToggleBallColorMode(opt.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 9999,
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                    border: 'none',
                    backgroundColor: active ? '#090319' : 'transparent',
                    color: active ? '#FFFFFF' : '#64748B',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              padding: '4px 5px',
              borderRadius: 9999,
              backgroundColor: '#F8F9FC',
              border: '1px solid #EAEBF0',
              boxShadow: '0 2px 10px rgba(9, 3, 25, 0.05)',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#94A3B8',
                paddingLeft: 8,
                paddingRight: 4,
                whiteSpace: 'nowrap',
              }}
            >
              Hollow:
            </span>
            {(
              [
                { id: 'all', label: 'All Words' },
                { id: 'base-only', label: 'base Only' },
                { id: 'com-only', label: '.com Only' },
              ] as const
            ).map((opt) => {
              const active = hollowMode === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handleToggleHollowMode(opt.id)}
                  style={{
                    padding: '5px 11px',
                    borderRadius: 9999,
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                    border: 'none',
                    backgroundColor: active ? '#090319' : 'transparent',
                    color: active ? '#FFFFFF' : '#64748B',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Right Controls */}
      {showControls && (
        <div
          style={{
            position: 'absolute',
            top: 24,
            right: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            zIndex: 100,
          }}
        >
          <button
            onClick={toggleSound}
            aria-label={soundActive ? 'Mute audio' : 'Enable audio'}
            title={soundActive ? 'Sound On' : 'Sound Muted'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 38,
              height: 38,
              borderRadius: 9999,
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: soundActive ? '#6B35EC' : '#94A3B8',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 2px 6px rgba(9, 3, 25, 0.05)',
            }}
          >
            {soundActive ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>

          <button
            onClick={play}
            aria-label="Replay intro animation"
            title="Replay Animation"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              fontSize: '13px',
              fontWeight: 600,
              borderRadius: 9999,
              border: '1px solid #E2E8F0',
              backgroundColor: '#FFFFFF',
              color: '#090319',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 2px 6px rgba(9, 3, 25, 0.05)',
            }}
          >
            <RotateCcw size={14} />
            Replay
          </button>

          {!isCompleted && (
            <button
              onClick={skip}
              aria-label="Skip intro animation"
              title="Skip to App"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                fontSize: '13px',
                fontWeight: 600,
                borderRadius: 9999,
                border: 'none',
                backgroundColor: '#090319',
                color: '#FFFFFF',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: '0 2px 8px rgba(9, 3, 25, 0.12)',
              }}
            >
              Skip
              <FastForward size={14} />
            </button>
          )}
        </div>
      )}

      {/* Main Staging Area */}
      <div
        ref={containerRef}
        className="intro-stage-container"
        style={{
          position: 'relative',
          padding: '4rem 2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10,
          willChange: 'transform, opacity',
        }}
      >
        <RallyWordmark
          svgRef={wordmarkSvgRef}
          rallyRef={rallyRef}
          baseRef={baseRef}
          comRef={comRef}
          fontFamily={activeFont.fontFamily}
          fontWeight={activeFont.weight}
          letterSpacing={activeFont.letterSpacing}
          rallyColor={activeColor.start.rally}
          baseColor={activeColor.start.base}
          comColor={activeColor.start.com}
        />

        {/* Act 0: Multiplayer Cursors & Figma Marquee Drawing the Rallybase.com Lettermark */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 45,
          }}
        >
          <div
            data-intro-marquee
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              opacity: 0,
              transformOrigin: 'top left',
              borderRadius: 14,
              border: '1.5px solid rgba(107, 53, 236, 0.78)',
              backgroundColor: 'rgba(244, 244, 246, 0.72)',
            }}
          >
            <span style={{ position: 'absolute', top: -4, left: -4, width: 8, height: 8, background: '#FFFFFF', border: '1.5px solid #6B35EC' }} />
            <span style={{ position: 'absolute', top: -4, right: -4, width: 8, height: 8, background: '#FFFFFF', border: '1.5px solid #6B35EC' }} />
            <span style={{ position: 'absolute', bottom: -4, left: -4, width: 8, height: 8, background: '#FFFFFF', border: '1.5px solid #6B35EC' }} />
            <span style={{ position: 'absolute', bottom: -4, right: -4, width: 8, height: 8, background: '#FFFFFF', border: '1.5px solid #6B35EC' }} />
          </div>

          {[
            { fill: '#6B35EC', stroke: '#FFFFFF' }, // Outer lettermark box
            { fill: '#FF2E93', stroke: '#FFFFFF' }, // Rally
            { fill: '#090319', stroke: '#FFFFFF' }, // base
            { fill: '#FFC501', stroke: '#090319' }, // .com
          ].map((c, idx) => (
            <div
              key={c.fill}
              data-intro-cursor={idx}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                opacity: 0,
                transformOrigin: 'top left',
                willChange: 'transform, opacity',
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                style={{ filter: 'drop-shadow(0 2px 5px rgba(9, 3, 25, 0.22))' }}
              >
                <path
                  d="M4 3L19.5 11.2L12.6 13.4L10.2 20.5L4 3Z"
                  fill={c.fill}
                  stroke={c.stroke}
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          ))}
        </div>

        {/* Gooey SVG Mitosis Bridge (connects Ball 1 & Ball 2 while pinching apart) */}
        <svg
          ref={splitBridgeRef}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            overflow: 'visible',
            opacity: 0,
            zIndex: 39,
          }}
        >
          <path data-bridge-path d="" fill={activeColor.backward.rally} />
        </svg>

        {/* Primary Tennis Ball (Ball 1 -> settles on left side of Rallybase) */}
        <PingPongBall
          ref={ballRef}
          shadowRef={ballShadowRef}
        />

        {/* Secondary Tennis Ball formed during Mitosis (Ball 2 -> bounces to right & bounces) */}
        <PingPongBall
          ref={ball2Ref}
          shadowRef={ball2ShadowRef}
        />

        {/* Stage indicator */}
        {showControls && (
          <div
            style={{
              marginTop: '2rem',
              fontSize: '11px',
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              fontWeight: 600,
              color: '#C4C9D4',
              opacity: stage === 'completed' ? 0 : 1,
              transition: 'opacity 0.2s ease',
            }}
          >
            {stage === 'forward-rally' && '· Forward Rally ·'}
            {stage === 'reverse-rally' && '· Reverse & Invert ·'}
            {stage === 'mitosis' && '· Mitosis ·'}
            {stage === 'flank-bounce' && '· Side Bounce ·'}
            {stage === 'word-impact' && '· Impact & Slide ·'}
            {stage === 'logo-handoff' && '· Transition ·'}
            {stage === 'smash-impact' && '· SMASH ·'}
          </div>
        )}
      </div>

      {/* Bottom Live Switchers for Experimentation (Color + Font) */}
      {showControls && (
        <div
          style={{
            position: 'absolute',
            bottom: 24,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            zIndex: 100,
            maxWidth: '94vw',
          }}
        >
          {/* Color Combo Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 6px',
              borderRadius: 9999,
              backgroundColor: '#F8F9FC',
              border: '1px solid #EAEBF0',
              boxShadow: '0 4px 20px rgba(9, 3, 25, 0.06)',
              overflowX: 'auto',
              maxWidth: '100%',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#94A3B8',
                paddingLeft: 10,
                paddingRight: 4,
                whiteSpace: 'nowrap',
              }}
            >
              Colors:
            </span>
            {COLOR_COMBOS.map((combo, idx) => {
              const active = idx === selectedColorIndex;
              return (
                <button
                  key={combo.id}
                  onClick={() => handleSelectColor(idx)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '6px 12px',
                    borderRadius: 9999,
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                    border: 'none',
                    backgroundColor: active ? '#090319' : 'transparent',
                    color: active ? '#FFFFFF' : '#64748B',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    {Array.from(
                      new Set([
                        combo.start.rally,
                        combo.start.base,
                        combo.start.com,
                        combo.backward.base,
                        combo.backward.com,
                      ])
                    ).map((hex) => (
                      <span
                        key={hex}
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          backgroundColor: hex,
                          border: active ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(0,0,0,0.1)',
                        }}
                      />
                    ))}
                  </span>
                  {combo.label}
                </button>
              );
            })}
          </div>

          {/* Font Switcher Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px',
              borderRadius: 9999,
              backgroundColor: '#F8F9FC',
              border: '1px solid #EAEBF0',
              boxShadow: '0 4px 20px rgba(9, 3, 25, 0.06)',
              overflowX: 'auto',
              maxWidth: '100%',
            }}
          >
            <span
              style={{
                fontSize: '11px',
                fontWeight: 600,
                color: '#94A3B8',
                paddingLeft: 10,
                paddingRight: 4,
                whiteSpace: 'nowrap',
              }}
            >
              Font:
            </span>
            {BRAND_FONTS.map((font, idx) => {
              const active = idx === selectedFontIndex;
              return (
                <button
                  key={font.id}
                  onClick={() => handleSelectFont(idx)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: 9999,
                    fontSize: '12px',
                    fontWeight: active ? 600 : 500,
                    fontFamily: font.fontFamily,
                    border: 'none',
                    backgroundColor: active ? '#090319' : 'transparent',
                    color: active ? '#FFFFFF' : '#64748B',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {font.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
