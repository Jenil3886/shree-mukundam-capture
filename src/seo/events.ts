// In-memory only. Never pass a URL, a DOM event or form data to a consumer.
type Signal =
  | 'wedding_visit'
  | 'portrait_visit'
  | 'phone_click'
  | 'whatsapp_click'
  | 'enquiry_saved';

export function signal(name: Signal) {
  if (
    import.meta.env.BASE_URL !== '/' ||
    new URLSearchParams(location.search).get('edit') === '1'
  )
    return;
  window.dispatchEvent(new CustomEvent('shree:conversion', { detail: name }));
}

export function contactClick(event: MouseEvent) {
  const link =
    event.target instanceof Element ? event.target.closest('a') : null;
  if (link?.protocol === 'tel:') signal('phone_click');
  if (link?.origin === 'https://wa.me') signal('whatsapp_click');
}
