// La animación pertenece al avatar; se conservan sus tiempos y reduced motion.
const soldierAvatarAnimationCss = `
        @keyframes soldier-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }

        @keyframes soldier-shadow-sway {
          0%, 100% { transform: scaleX(1); opacity: 0.78; }
          50% { transform: scaleX(0.9); opacity: 0.52; }
        }

        @keyframes soldier-eye-blink {
          0%, 44%, 47%, 74%, 77%, 100% { transform: scaleY(1); }
          45% { transform: scaleY(0.7); }
          46% { transform: scaleY(0.45); }
          75% { transform: scaleY(0.72); }
          76% { transform: scaleY(0.5); }
        }

        @keyframes soldier-breath {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.02); }
        }

        @keyframes soldier-head-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-0.8px); }
        }

        @keyframes soldier-arm-left {
          0%, 100% { transform: rotate(2deg); }
          50% { transform: rotate(8deg) translateY(-1px); }
        }

        @keyframes soldier-arm-right {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(-8deg) translateY(-1px); }
        }

        @keyframes soldier-leg-left {
          0%, 100% { transform: rotate(1deg); }
          50% { transform: rotate(-2deg) translateY(-1px); }
        }

        @keyframes soldier-leg-right {
          0%, 100% { transform: rotate(-1deg); }
          50% { transform: rotate(2deg) translateY(-1px); }
        }

        .soldier-avatar {
          transform-origin: center bottom;
        }

        .soldier-float {
          animation: soldier-float 2.1s ease-in-out infinite;
        }

        .soldier-shadow {
          animation: soldier-shadow-sway 2.1s ease-in-out infinite;
        }

        .soldier-eye {
          transform-box: fill-box;
          transform-origin: center center;
          animation: soldier-eye-blink 4.8s ease-in-out infinite;
        }

        .soldier-body-wrap {
          transform-box: fill-box;
          transform-origin: center center;
          transform: translateY(6px) scale(0.9, 0.99);
        }

        .soldier-body {
          transform-origin: center center;
          animation: soldier-breath 2.3s ease-in-out infinite;
        }

        .soldier-head-wrap {
          transform-box: fill-box;
          transform-origin: center center;
          transform: translateY(-6px) scale(1.02);
        }

        .soldier-head {
          transform-origin: center 110px;
          animation: soldier-head-bob 2.3s ease-in-out infinite;
        }

        .soldier-arm-left {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-arm-left 2.2s ease-in-out infinite;
        }

        .soldier-arm-right {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-arm-right 2.2s ease-in-out infinite;
        }

        .soldier-leg-left {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-leg-left 2.1s ease-in-out infinite;
        }

        .soldier-leg-right {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-leg-right 2.1s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .soldier-float,
          .soldier-shadow,
          .soldier-eye,
          .soldier-body-wrap,
          .soldier-body,
          .soldier-head-wrap,
          .soldier-head,
          .soldier-arm-left,
          .soldier-arm-right,
          .soldier-leg-left,
          .soldier-leg-right {
            animation: none !important;
          }
        }
      `;

export function SoldierAvatarAnimationStyles() {
  return <style>{soldierAvatarAnimationCss}</style>;
}
