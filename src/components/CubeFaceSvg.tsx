import React from 'react';
import { BlockFace, GridSize } from '../types/kohs';

interface CubeFaceSvgProps {
  face: BlockFace;
  className?: string;
}

const WHITE_FILL = '#FBF9F5';
const RED_FILL = '#C42525';

export const CubeFaceSvg: React.FC<CubeFaceSvgProps> = ({ face, className = '' }) => {
  return (
    <svg
      viewBox="0 0 100 100"
      className={`block w-full h-full ${className}`}
      aria-hidden="true"
      shapeRendering="geometricPrecision"
    >
      {face === 'solid-white' && <rect x="0" y="0" width="100" height="100" fill={WHITE_FILL} />}
      {face === 'solid-red' && <rect x="0" y="0" width="100" height="100" fill={RED_FILL} />}
      {face === 'diag-tl' && (
        <>
          <rect x="0" y="0" width="100" height="100" fill={WHITE_FILL} />
          <polygon points="0,0 100,0 0,100" fill={RED_FILL} />
        </>
      )}
      {face === 'diag-tr' && (
        <>
          <rect x="0" y="0" width="100" height="100" fill={WHITE_FILL} />
          <polygon points="0,0 100,0 100,100" fill={RED_FILL} />
        </>
      )}
      {face === 'diag-br' && (
        <>
          <rect x="0" y="0" width="100" height="100" fill={WHITE_FILL} />
          <polygon points="100,0 100,100 0,100" fill={RED_FILL} />
        </>
      )}
      {face === 'diag-bl' && (
        <>
          <rect x="0" y="0" width="100" height="100" fill={WHITE_FILL} />
          <polygon points="0,0 100,100 0,100" fill={RED_FILL} />
        </>
      )}
    </svg>
  );
};

interface PatternGridPreviewProps {
  faces: BlockFace[];
  size: GridSize;
  showGrid?: boolean;
  className?: string;
}

export const PatternGridPreview: React.FC<PatternGridPreviewProps> = ({
  faces,
  size,
  showGrid = false,
  className = '',
}) => {
  const step = 100 / size;
  const linePositions = Array.from({ length: size - 1 }, (_, i) => (i + 1) * step);

  return (
    <div
      className={`relative overflow-hidden bg-[#FBF9F5] ${className}`}
      role="img"
      aria-label={`Схема ${size} на ${size}`}
    >
      <div
        className="grid w-full h-full"
        style={{
          gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${size}, minmax(0, 1fr))`,
          gap: '0px',
        }}
      >
        {faces.map((face, index) => (
          <div key={index} className="w-full h-full aspect-square">
            <CubeFaceSvg face={face} />
          </div>
        ))}
      </div>

      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 w-full h-full transition-opacity duration-150 ${
          showGrid ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {linePositions.map((pos) => (
          <React.Fragment key={`v-${pos}`}>
            <line
              x1={pos}
              y1="0"
              x2={pos}
              y2="100"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={pos}
              y1="0"
              x2={pos}
              y2="100"
              stroke="rgba(28, 27, 25, 0.85)"
              strokeWidth="1.25"
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
            />
          </React.Fragment>
        ))}
        {linePositions.map((pos) => (
          <React.Fragment key={`h-${pos}`}>
            <line
              x1="0"
              y1={pos}
              x2="100"
              y2={pos}
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1="0"
              y1={pos}
              x2="100"
              y2={pos}
              stroke="rgba(28, 27, 25, 0.85)"
              strokeWidth="1.25"
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
            />
          </React.Fragment>
        ))}
      </svg>
    </div>
  );
};
