/** Keeps the menu and the address on the card in sight, however he got to it. */
export function whereabouts(root: HTMLElement) {
  const links = [...root.querySelectorAll<HTMLAnchorElement>('.bar > nav a[href^="#"]')];
  let lit: string | undefined;
  let stood: string | undefined;
  /** An address may name something inside the card, as #casa-avenca does. */
  const within = (id: string) => {
    const now = decodeURIComponent(window.location.hash.slice(1));
    return now === id || !!root.querySelector(`[id="${id}"] [data-project="${CSS.escape(now)}"]`);
  };
  return {
    /** The card he is passing. */
    pass(id: string) {
      if (id === lit) return;
      lit = id;
      for (const link of links) {
        if (link.hash === `#${id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      }
    },
    /** The card he stopped at. */
    stand(id: string) {
      if (id === stood) return;
      stood = id;
      if (within(id)) return;
      const { pathname, search } = window.location;
      history.replaceState(null, "", id === "inicio" ? pathname + search : `#${id}`);
    },
  };
}
