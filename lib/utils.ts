let counter = 0;

export function generateId(): string {
  counter++;
  return `msg-${Date.now()}-${counter}`;
}

export function scrollToBottom(element: HTMLElement | null) {
  if (element) {
    element.scrollTop = element.scrollHeight;
  }
}
