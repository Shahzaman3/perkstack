import { Mark } from "./shell";
export default function CollectionArt({ kind }: { kind: string }) {
  return (
    <div aria-hidden className={"object " + kind}>
      <svg className="swirls" viewBox="0 0 200 164" fill="none">
        {Array.from({ length: 13 }, (_, i) => (
          <ellipse
            key={i}
            cx="119"
            cy="83"
            rx={65 + i * 6}
            ry={32 + i * 4}
            transform="rotate(-33 119 83)"
            stroke="currentColor"
            strokeWidth=".75"
          />
        ))}
      </svg>
      {kind === "student" ? (
        <div className="mini">
          <div />
          <div />
          <div>
            <Mark />
            <span />
            <i />
          </div>
        </div>
      ) : kind === "ai" ? (
        <svg className="spark" viewBox="0 0 170 160">
          <defs>
            <linearGradient id="aipaint" x1=".12" y1=".15" x2=".83" y2=".94">
              <stop stopColor="#f0dfff" />
              <stop offset=".28" stopColor="#bf95ff" />
              <stop offset=".62" stopColor="#8a47ff" />
              <stop offset="1" stopColor="#5821e9" />
            </linearGradient>
            <linearGradient id="aiside">
              <stop stopColor="#6339da" />
              <stop offset=".32" stopColor="#4920bc" />
              <stop offset=".72" stopColor="#8149ff" />
              <stop offset="1" stopColor="#a381f7" />
            </linearGradient>
            <path
              id="shine"
              d="M75 12Q80 -1 85 12C94 48 105 60 143 69Q156 74 143 79C105 88 94 102 85 138Q80 151 75 138C66 102 54 88 17 79Q4 74 17 69C55 60 66 48 75 12Z"
            />
          </defs>
          <g transform="rotate(12 80 75)">
            {Array.from({ length: 10 }, (_, i) => (
              <use
                key={i}
                href="#shine"
                fill="url(#aiside)"
                x={4 - i * 0.4}
                y={11 - i}
              />
            ))}
            <use
              href="#shine"
              fill="url(#aipaint)"
              stroke="#e5d2ff"
              strokeWidth="1.4"
            />
            <path
              d="M80 11L80 74L17 74Q68 68 80 11"
              fill="white"
              opacity=".55"
            />
            <path
              d="M80 74L143 74Q96 83 80 137Z"
              fill="#6e39df"
              opacity=".27"
            />
          </g>
          <use
            href="#shine"
            transform="translate(111 0) scale(.36)"
            fill="url(#aipaint)"
          />
          <use
            href="#shine"
            transform="translate(1 101) scale(.25)"
            fill="url(#aipaint)"
          />
        </svg>
      ) : (
        <div className="playart">
          <div />
          <div />
          <div>
            <svg viewBox="0 0 48 52">
              <path
                d="M4 8Q4 1 11 4L44 22Q51 26 44 30L11 49Q4 52 4 44Z"
                fill="white"
              />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
