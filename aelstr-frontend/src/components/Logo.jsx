import w150 from '../assets/logo/logo-150.webp';
import w300 from '../assets/logo/logo-300.webp';
import w450 from '../assets/logo/logo-450.webp';
import w600 from '../assets/logo/logo-600.webp';

// Browser memilih ukuran yang pas dengan layarnya, supaya logo tidak buram karena diperkecil atau diperbesar
const SRC_SET = `${w150} 150w, ${w300} 300w, ${w450} 450w, ${w600} 600w`;

export default function Logo({ className, lazy }) {
  return (
    <img
      src={w300}
      srcSet={SRC_SET}
      sizes="150px"
      alt="AelSTR"
      className={className}
      width="150"
      height="50"
      loading={lazy ? 'lazy' : undefined}
    />
  );
}
