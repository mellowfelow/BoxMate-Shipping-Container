import { ImageResponse } from 'next/og';
import fs from 'fs';
import path from 'path';

export const size = {
  width: 180,
  height: 180,
};
export const contentType = 'image/png';

export default function AppleIcon() {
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
          overflow: 'hidden',
        }}
      >
        {dataUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={dataUrl}
            alt="Box Mate"
            width={180}
            height={180}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <div style={{ color: '#C89D6C', fontSize: 64, fontWeight: 700 }}>BM</div>
        )}
      </div>
    ),
    { ...size }
  );
}
