type Handler = () => void;

const handlers: Handler[] = [];

/** The most recently registered handler receives the Android back button. */
export function pushBackHandler(handler: Handler) {
  handlers.push(handler);
  return () => {
    const i = handlers.lastIndexOf(handler);
    if (i !== -1) handlers.splice(i, 1);
  };
}

export function runBackHandler() {
  const handler = handlers[handlers.length - 1];
  if (!handler) return false;
  handler();
  return true;
}
