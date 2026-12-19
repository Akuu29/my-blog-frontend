type Named = { name: string };

// Names are unique per user, case-sensitively on the server. Matching ignoring case here keeps
// "Rust" and "rust" from both being created by mistake: the existing one is used or reported instead.
export const findByName = <T extends Named>(items: Array<T>, name: string) =>
  items.find((item) => item.name.toLowerCase() === name.trim().toLowerCase());
