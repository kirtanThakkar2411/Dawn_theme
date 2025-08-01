document.addEventListener("DOMContentLoaded", function () {
  const faqButtons = document.querySelectorAll('.faq-question');

  faqButtons.forEach(btn => {
    btn.addEventListener('click', function () {
      const parent = this.parentElement;
      const isOpen = parent.classList.contains('open');

      // Close all
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.remove('open');
        item.querySelector('.faq-question').classList.remove('active');
      });

      if (!isOpen) {
        parent.classList.add('open');
        this.classList.add('active');
      }
    });
  });
});

