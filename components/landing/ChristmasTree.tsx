import type { CSSProperties } from 'react'

const STAR_POINTS =
  '4.55,0 5.95,2.85 9.1,3.3 6.82,5.52 7.36,8.65 4.55,7.17 1.74,8.65 2.27,5.52 0,3.3 3.14,2.85'

const ORNAMENTS = [
  { cx: 108, cy: 82, r: 3.2, color: '#ed232a', delay: 0 },
  { cx: 132, cy: 72, r: 2.6, color: '#f0a500', delay: 0.45 },
  { cx: 120, cy: 96, r: 2.8, color: '#1a7cc9', delay: 0.9 },
  { cx: 98, cy: 130, r: 3.4, color: '#f0a500', delay: 0.2 },
  { cx: 142, cy: 124, r: 2.8, color: '#ed232a', delay: 0.7 },
  { cx: 120, cy: 150, r: 3.2, color: '#ffffff', delay: 1.1 },
  { cx: 108, cy: 161, r: 2.5, color: '#1a7cc9', delay: 0.35 },
  { cx: 134, cy: 158, r: 2.8, color: '#f0a500', delay: 1.35 },
  { cx: 88, cy: 199, r: 3.4, color: '#ed232a', delay: 0.6 },
  { cx: 152, cy: 194, r: 3, color: '#f0a500', delay: 1.05 },
  { cx: 110, cy: 217, r: 3.3, color: '#1a7cc9', delay: 0.15 },
  { cx: 132, cy: 225, r: 2.8, color: '#ed232a', delay: 0.85 },
  { cx: 120, cy: 239, r: 3.4, color: '#f0a500', delay: 1.45 },
  { cx: 97, cy: 232, r: 2.6, color: '#ffffff', delay: 1.2 },
  { cx: 143, cy: 224, r: 2.7, color: '#1a7cc9', delay: 0.5 },
]

const SPARKS = [
  { x: 62, y: 90, size: 0.8, delay: 0 },
  { x: 182, y: 110, size: 0.6, delay: 0.7 },
  { x: 48, y: 166, size: 0.55, delay: 1.3 },
  { x: 192, y: 190, size: 0.75, delay: 0.4 },
  { x: 70, y: 240, size: 0.6, delay: 1.8 },
  { x: 176, y: 258, size: 0.55, delay: 1.1 },
  { x: 88, y: 62, size: 0.45, delay: 2.1 },
  { x: 154, y: 54, size: 0.5, delay: 1.6 },
  { x: 40, y: 226, size: 0.5, delay: 2.4 },
  { x: 200, y: 148, size: 0.45, delay: 0.95 },
]

export default function ChristmasTree() {
  return (
    <div className="hero-tree" aria-hidden="true">
      <svg viewBox="0 0 240 360" role="presentation">
        <defs>
          <linearGradient id="xmasTreeFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2e9e63" stopOpacity="0.34" />
            <stop offset="1" stopColor="#0b5c36" stopOpacity="0.58" />
          </linearGradient>
          <radialGradient id="xmasTreeHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#fdf6e6" stopOpacity="0.65" />
            <stop offset="0.55" stopColor="#fdf6e6" stopOpacity="0.25" />
            <stop offset="1" stopColor="#fdf6e6" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="xmasStarGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#ffe9a3" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffe9a3" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="120" cy="175" r="128" fill="url(#xmasTreeHalo)" />

        <g className="tree-trunk">
          <path pathLength="1" d="M112 251 L112 274 Q120 282 128 274 L128 251" />
        </g>

        <g className="tree-tier tier-1">
          <path
            className="tree-fill"
            d="M120 34 C111 55 101 76 91 97 C101 93 109 95 120 100 C131 95 139 93 149 97 C139 76 129 55 120 34 Z"
          />
          <path
            className="tree-line"
            pathLength="1"
            d="M120 34 C111 55 101 76 91 97 C101 93 109 95 120 100 C131 95 139 93 149 97 C139 76 129 55 120 34 Z"
          />
        </g>

        <g className="tree-tier tier-2">
          <path
            className="tree-fill"
            d="M120 84 C109 112 97 139 81 170 C94 164 108 166 120 172 C132 166 146 164 159 170 C143 139 131 112 120 84 Z"
          />
          <path
            className="tree-line"
            pathLength="1"
            d="M120 84 C109 112 97 139 81 170 C94 164 108 166 120 172 C132 166 146 164 159 170 C143 139 131 112 120 84 Z"
          />
        </g>

        <g className="tree-tier tier-3">
          <path
            className="tree-fill"
            d="M120 138 C106 174 91 211 68 249 C88 240 106 242 120 250 C134 242 152 240 172 249 C149 211 134 174 120 138 Z"
          />
          <path
            className="tree-line"
            pathLength="1"
            d="M120 138 C106 174 91 211 68 249 C88 240 106 242 120 250 C134 242 152 240 172 249 C149 211 134 174 120 138 Z"
          />
        </g>

        <g className="tree-star">
          <circle cx="120" cy="30" r="34" fill="url(#xmasStarGlow)" />
          <path
            d="M120 8 L126.4 24.4 L143.8 24.4 L129.8 34.9 L135.2 52 L120 41.5 L104.8 52 L110.2 34.9 L96.2 24.4 L113.6 24.4 Z"
            fill="#f5b301"
            stroke="#ffe9a3"
            strokeWidth="1.2"
          />
        </g>

        <g className="tree-ornaments">
          {ORNAMENTS.map((ornament, index) => (
            <circle
              key={index}
              className="tree-ornament"
              cx={ornament.cx}
              cy={ornament.cy}
              r={ornament.r}
              fill={ornament.color}
              style={{ animationDelay: `${ornament.delay}s` } as CSSProperties}
            />
          ))}
        </g>

        <g className="tree-sparks">
          {SPARKS.map((spark, index) => (
            <g key={index} transform={`translate(${spark.x} ${spark.y}) scale(${spark.size})`}>
              <g
                className="tree-spark"
                style={{ animationDelay: `${spark.delay}s` } as CSSProperties}
              >
                {index % 3 === 0 ? (
                  <circle cx="2.5" cy="2.5" r="2.5" fill="#f0a500" />
                ) : (
                  <polygon points={STAR_POINTS} fill={index % 2 === 0 ? '#ffffff' : '#f0a500'} />
                )}
              </g>
            </g>
          ))}
        </g>

        <g className="tree-comet">
          <circle r="9" fill="url(#xmasStarGlow)" />
          <polygon points={STAR_POINTS} fill="#ffe9a3" transform="translate(-4.5 -4.3) scale(0.9)" />
          <animateMotion
            dur="7s"
            begin="2.2s"
            repeatCount="indefinite"
            path="M120 138 C106 174 91 211 68 249 C88 240 106 242 120 250 C134 242 152 240 172 249 C149 211 134 174 120 138 Z"
          />
        </g>

        <text x="120" y="316" textAnchor="middle" className="tree-message">
          ¡Feliz Navidad!
        </text>
        <text x="120" y="336" textAnchor="middle" className="tree-signature">
          REGIONAL 15
        </text>
      </svg>
    </div>
  )
}
