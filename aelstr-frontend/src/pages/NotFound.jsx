import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <header className="page-head">
        <h1>Halaman tidak ditemukan</h1>
        <p>Alamatnya mungkin salah ketik atau sudah berubah.</p>
      </header>
      <Link to="/" className="btn solid">Lihat katalog</Link>
    </div>
  );
}
