'use client';

export default function ManagerAction({ target, children }) {
  function openAction() {
    const section = document.getElementById(target);
    const details = section?.querySelector('details');
    if (!details) return;

    details.open = true;
    section.scrollIntoView({ block: 'start' });
    details.querySelector('input')?.focus({ preventScroll: true });
  }

  return <button type="button" onClick={openAction}>{children}</button>;
}
