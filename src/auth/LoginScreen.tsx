import { TapeLogo } from '../brand/TapeLogo'
import { SignInForm } from './SignInForm'

/** The sign-in form on a full screen, shown instead of the app when there is no session. */
export function LoginScreen() {
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <div className="board w-full max-w-sm rounded-[3px]">
        <div className="tape h-3 rounded-t-[3px]" />
        <div className="space-y-5 px-6 pt-5 pb-6">
          {/* As in the header: the tape logo stands in for "Prep", the hidden text keeps the full name. */}
          <h1 className="page-title flex items-center gap-1.5">
            <TapeLogo className="h-13 w-auto" />
            <span className="sr-only">Prep </span>
            Planner
          </h1>
          <SignInForm />
        </div>
      </div>
    </main>
  )
}
