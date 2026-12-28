import { ImageResponse } from 'next/og';
import fs from 'fs';
import path from 'path';

export const size = {
  width: 64,
  height: 64,
};
export const contentType = 'image/png';

export default function Icon() {
  const emblemPath = path.join(process.cwd(), 'public', 'images', 'boxmate-emblem.jpg');
  let dataUrl = '';
  try {
    const buf = fs.readFileSync(emblemPath);
    dataUrl = `data:image/jpeg;base64,${buf.toString('base64')}`;
  } catch {
    dataUrl = '';
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#141C18',
          borderRadius: '12px',
          overflow: 'hidden',
          border: '2px solid #C89D6C',
        }}
      >
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt="Box Mate"
            width={64}
            height={64}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div
            style={{
              color: '#C89D6C',
              fontSize: 28,
              fontWeight: 700,
              letterSpacing: '0.06em',
            }}
          >
            BM
          </div>
        )}
      </div>
    ),
    { ...size }
  );
}
