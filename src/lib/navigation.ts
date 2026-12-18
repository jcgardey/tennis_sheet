// Full page load. Used where client state (e.g. cached queries) must not survive,
// like logging out. Kept in its own module so tests can mock it.
export const hardNavigate = (url: string) => {
  window.location.assign(url);
};
