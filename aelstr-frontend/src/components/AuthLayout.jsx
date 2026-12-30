import '../auth.css';

const ART = {
  login: { src: '/banners/mlbb.jpg', position: '62% 50%' },
  register: { src: '/banners/freefire.jpg', position: '56% 50%' },
  verify: { src: '/banners/genshin.jpg', position: '64% 50%' },
};

export default function AuthLayout({ page, children }) {
  const { src, position } = ART[page];

  return (
    <div className="auth">
      <div className="auth-art">
        {/* key membuat gambar baru muncul perlahan saat pindah antara masuk dan daftar */}
        <img
          key={src}
          src={src}
          alt=""
          width="1400"
          height="788"
          fetchPriority="high"
          style={{ objectPosition: position }}
        />
      </div>
      <div className="auth-panel">
        <div className="auth-box">{children}</div>
      </div>
    </div>
  );
}
