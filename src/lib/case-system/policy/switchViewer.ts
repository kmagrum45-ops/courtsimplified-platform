/**
 * A feature switch decided for one request, with the signed-in viewer (site owner, 11 Dec 2026: "owner" = an owner
 * account list read on the server). Server only: it authenticates the request.
 *
 *   - "off" (the switch, or one it needs): false at once, before anything about the request is read.
 *   - otherwise the request's signed-in user is resolved (the bearer token only; serverAuth.ts memoises it per request,
 *     so the route's own sign-in check later costs nothing) and featureOn decides: "everyone" on, "owner" only for an
 *     account in OWNER_ACCOUNTS. A guest is off for "owner".
 *
 * Routes built from injected dependencies (createStrategyPost and the like) resolve the user themselves and pass it as
 * the viewer; the rest call featureOnForRequest. test:switch-owner-routes proves both with a synthetic owner list.
 */
import { getAuthenticatedUser } from "../../supabase/serverAuth";
import { featureOn, notSwitchedOff, type FeatureName, type SwitchViewer } from "./switches";

type Authenticate = (request: Request) => Promise<SwitchViewer>;

/** The request's signed-in viewer for a switch: null for a guest or a failed check. */
export async function switchViewerOf(request: Request, authenticate: Authenticate = getAuthenticatedUser): Promise<SwitchViewer> {
  return authenticate(request).catch(() => null);
}

/** Is this switch on for this request's viewer? */
export async function featureOnForRequest(
  name: FeatureName,
  request: Request,
  authenticate: Authenticate = getAuthenticatedUser,
): Promise<boolean> {
  if (!notSwitchedOff(name)) return false;
  return featureOn(name, { viewer: await switchViewerOf(request, authenticate) });
}
