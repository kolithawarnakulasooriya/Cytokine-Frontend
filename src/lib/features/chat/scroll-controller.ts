export function followConversation(node: HTMLElement, onFollowing: (following: boolean) => void) {
  let following = true;
  let frame = 0;
  function scroll() {
    following = node.scrollHeight - node.clientHeight - node.scrollTop < 96;
    onFollowing(following);
  }
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      if (following) node.scrollTop = node.scrollHeight;
    });
  });
  if (node.firstElementChild) observer.observe(node.firstElementChild);
  node.addEventListener('scroll', scroll, { passive: true });
  return {
    latest() {
      following = true;
      onFollowing(true);
      node.scrollTo({
        top: node.scrollHeight,
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      });
    },
    destroy() {
      observer.disconnect();
      cancelAnimationFrame(frame);
      node.removeEventListener('scroll', scroll);
    },
  };
}
