
import React from "react";

interface MimoMascotProps {
  message?: string;
  size?: number;
  hideMessage?: boolean;
}

export function MimoMascot({
  message = "Halo! Aku Mimo! 👋",
  size = 260,
  hideMessage = false,
}: MimoMascotProps) {
  return (
    <div className="mimo-container">
      <style>{`
        .mimo-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
        }

        .mimo-character {
          width: 100%;
          max-width: ${size}px;
          overflow: visible;
          animation: mimoFloat 3s ease-in-out infinite;
        }

        .mimo-wave {
          transform-box: view-box;
          transform-origin: 190px 205px;
          animation: mimoWave 1.4s ease-in-out infinite;
        }

        .mimo-eyes {
          animation: mimoBlink 4s infinite;
          transform-origin: center;
        }

        .mimo-tail {
          transform-origin: 210px 330px;
          animation: mimoTail 2s ease-in-out infinite;
        }

        .mimo-message {
          padding: 10px 20px;
          border-radius: 18px;
          background: #eaf5ff;
          color: #1674c8;
          font-weight: 700;
          font-size: 14px;
          box-shadow: 0 4px 14px #1674c820;
          animation: mimoMessage 2s ease-in-out infinite;
        }

        @keyframes mimoFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes mimoWave {
          0%, 100% { transform: rotate(0deg); }
          20% { transform: rotate(-22deg); }
          40% { transform: rotate(8deg); }
          60% { transform: rotate(-22deg); }
          80% { transform: rotate(5deg); }
        }

        @keyframes mimoBlink {
          0%, 45%, 49%, 100% { transform: scaleY(1); }
          47% { transform: scaleY(0.08); }
        }

        @keyframes mimoTail {
          0%, 100% { transform: rotate(-5deg); }
          50% { transform: rotate(9deg); }
        }

        @keyframes mimoMessage {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }

        @media (prefers-reduced-motion: reduce) {
          .mimo-character, .mimo-wave, .mimo-eyes,
          .mimo-tail, .mimo-message {
            animation: none;
          }
        }
      `}</style>

      <svg
        className="mimo-character"
        viewBox="0 0 300 390"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Mimo, kucing robot yang sedang melambaikan tangan"
      >
        <defs>
          <linearGradient id="mimoBody" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#cce8ff" />
          </linearGradient>
          <linearGradient id="mimoBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#54baff" />
            <stop offset="100%" stopColor="#1674d5" />
          </linearGradient>
          <filter id="mimoShadow">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        {/* Ground shadow */}
        <ellipse
          cx="150" cy="365" rx="75" ry="10"
          fill="#7ab9e8" opacity=".2"
          filter="url(#mimoShadow)"
        />

        {/* Tail */}
        <g className="mimo-tail">
          <path
            d="M210 320 C265 330 272 270 238 260"
            fill="none"
            stroke="#b8dfff"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M210 320 C265 330 272 270 238 260"
            fill="none"
            stroke="#2588e8"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>

        {/* Legs */}
        <ellipse cx="115" cy="333" rx="27" ry="19" fill="#d9efff" />
        <ellipse cx="185" cy="333" rx="27" ry="19" fill="#d9efff" />
        <ellipse cx="115" cy="337" rx="16" ry="7" fill="#6ab8f5" />
        <ellipse cx="185" cy="337" rx="16" ry="7" fill="#6ab8f5" />

        {/* Body / hoodie */}
        <path
          d="M88 230 Q150 205 212 230 L224 319
             Q150 347 76 319 Z"
          fill="url(#mimoBlue)"
        />
        <path
          d="M110 238 Q150 225 190 238 L198 316
             Q150 329 102 316 Z"
          fill="#eaf6ff"
        />

        {/* Hoodie pocket */}
        <path
          d="M121 275 Q150 264 179 275 L174 303 Q150 313 126 303 Z"
          fill="#c5e6ff"
          stroke="#8ccaff"
          strokeWidth="2"
        />
        <circle cx="150" cy="287" r="8" fill="#2588e8" />
        <path d="M146 287 Q150 281 154 287 Q150 294 146 287" fill="#fff"/>

        {/* Left arm */}
        <path
          d="M89 247 Q56 258 66 291"
          fill="none"
          stroke="#eaf6ff"
          strokeWidth="20"
          strokeLinecap="round"
        />
        <circle cx="66" cy="293" r="13" fill="#b8dfff" />

        {/* Waving arm */}
        <g className="mimo-wave">
          <path
            d="M207 247 Q238 225 232 193"
            fill="none"
            stroke="#eaf6ff"
            strokeWidth="21"
            strokeLinecap="round"
          />
          <path
            d="M207 247 Q238 225 232 193"
            fill="none"
            stroke="#9bd3ff"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="233" cy="185" r="17" fill="#d7edff" />
          <circle cx="233" cy="185" r="11" fill="#6dbaff" />
          <circle cx="228" cy="179" r="4" fill="#fff" />
        </g>

        {/* Head */}
        <path
          d="M65 125 L76 39 Q78 27 90 40 L121 65
             Q150 52 179 65 L210 40 Q222 27 224 39
             L235 125 Q244 185 220 217
             Q150 260 80 217 Q56 185 65 125Z"
          fill="url(#mimoBody)"
          stroke="#9acdf5"
          strokeWidth="3"
        />

        {/* Inner ears */}
        <path d="M84 55 L92 95 L112 75Z" fill="#74bfff"/>
        <path d="M216 55 L208 95 L188 75Z" fill="#74bfff"/>

        {/* Face screen */}
        <rect
          x="83" y="102" width="134" height="105"
          rx="37"
          fill="#142b46"
          stroke="#5bb5ff"
          strokeWidth="4"
        />

        {/* Eyes */}
        <g className="mimo-eyes">
          <ellipse cx="119" cy="148" rx="10" ry="16" fill="#54c8ff"/>
          <ellipse cx="181" cy="148" rx="10" ry="16" fill="#54c8ff"/>
          <circle cx="116" cy="143" r="3" fill="#fff"/>
          <circle cx="178" cy="143" r="3" fill="#fff"/>
        </g>

        {/* Smile */}
        <path
          d="M133 170 Q150 188 167 170"
          fill="none"
          stroke="#69d1ff"
          strokeWidth="4"
          strokeLinecap="round"
        />

        {/* Cheeks */}
        <ellipse cx="101" cy="173" rx="9" ry="5" fill="#ff9eb8" opacity=".7"/>
        <ellipse cx="199" cy="173" rx="9" ry="5" fill="#ff9eb8" opacity=".7"/>

        {/* Small antenna */}
        <path
          d="M150 61 L150 44"
          stroke="#62baff"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx="150" cy="36" r="8" fill="#ffca55"/>
        <circle cx="147" cy="33" r="3" fill="#fff"/>

        {/* Decorative sparkles */}
        <path d="M45 125 L49 135 L59 139 L49 143 L45 153 L41 143 L31 139 L41 135Z" fill="#ffcf61"/>
        <path d="M256 105 L259 113 L267 116 L259 119 L256 127 L253 119 L245 116 L253 113Z" fill="#70c9ff"/>
      </svg>

      {!hideMessage && <div className="mimo-message">{message}</div>}
    </div>
  );
}
