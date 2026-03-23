export const USER_ID_STORAGE_KEY = "onboardai_user_id";

export function readStoredUserId(): string | null {
  try {
    const raw = localStorage.getItem(USER_ID_STORAGE_KEY);
    if (!raw) return null;
    const id = Number(raw);
    return Number.isFinite(id) && id > 0 ? raw : null;
  } catch {
    return null;
  }
}

/** Fired when localStorage session is cleared or set (e.g. log out) so Layout re-reads user id. */
export const SESSION_CHANGED_EVENT = "onboardai:session-changed";

/** HomePage listens so header “Sign in” can open the modal without prop drilling. */
export const OPEN_SIGNIN_MODAL_EVENT = "onboardai:open-signin-modal";
