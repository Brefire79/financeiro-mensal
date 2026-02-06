/* ========================================
   Modal Component — Bottom Sheet
   ======================================== */

let isOpen = false;

export function openModal(title, contentHTML, onClose = null) {
  const overlay = document.getElementById('modal-overlay');
  if (!overlay) return;

  overlay.innerHTML = `
    <div class="modal-sheet" id="modal-sheet">
      <div class="modal-handle"></div>
      <div class="modal-title">${title}</div>
      <div class="modal-body">${contentHTML}</div>
    </div>
  `;

  overlay.classList.remove('hidden');
  isOpen = true;
  document.body.style.overflow = 'hidden';

  // Close on overlay click (outside sheet)
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeModal();
      if (onClose) onClose();
    }
  });

  // Close on handle click
  overlay.querySelector('.modal-handle')?.addEventListener('click', () => {
    closeModal();
    if (onClose) onClose();
  });

  return overlay.querySelector('.modal-body');
}

export function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (!overlay) return;
  
  const sheet = overlay.querySelector('.modal-sheet');
  if (sheet) {
    sheet.style.animation = 'sheetDown 0.25s ease-in forwards';
    sheet.addEventListener('animationend', () => {
      overlay.classList.add('hidden');
      overlay.innerHTML = '';
      document.body.style.overflow = '';
    }, { once: true });
  } else {
    overlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  isOpen = false;

  // Add the exit animation
  const style = document.createElement('style');
  style.textContent = `
    @keyframes sheetDown {
      to { transform: translateY(100%); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
  setTimeout(() => style.remove(), 500);
}

export function isModalOpen() {
  return isOpen;
}
