import Swal from 'sweetalert2';

const theme = {
  background: '#151a25',
  color: '#eef1f7',
  buttonsStyling: false,
  customClass: {
    popup: 'ael-swal',
    title: 'ael-swal-title',
    htmlContainer: 'ael-swal-text',
    confirmButton: 'ael-swal-btn',
    cancelButton: 'ael-swal-btn ael-swal-cancel',
  },
  showClass: { popup: 'ael-swal-in' },
  hideClass: { popup: 'ael-swal-out' },
};

const toastBase = {
  ...theme,
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timerProgressBar: true,
  timer: 3000,
};

export const toastSuccess = (title, text = '') =>
  Swal.fire({ ...toastBase, icon: 'success', iconColor: '#25d366', title, text });

export const toastError = (title, text = '') =>
  Swal.fire({ ...toastBase, icon: 'error', iconColor: '#e5384f', title, text, timer: 4000 });

export const toastInfo = (title, text = '') =>
  Swal.fire({ ...toastBase, icon: 'info', iconColor: '#a855f7', title, text });

// Popup konfirmasi, mengembalikan true kalau user menekan tombol "ya"
export const confirmBox = async ({ title, text, confirmText = 'Ya', cancelText = 'Batal' }) => {
  const res = await Swal.fire({
    ...theme,
    icon: 'question',
    iconColor: '#a855f7',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
  });
  return res.isConfirmed;
};