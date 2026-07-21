import Link from "next/link";
import { useSession } from "next-auth/react";

export default function Navbar({ onOpen, setMode }) {
  const { data: session, status } = useSession();
  const loading = status === "loading";

  return (
    <header>
      <nav>
        <ul>
          <li>
            <Link href="/">Home</Link>
          </li>
          <li>
            <Link href="/sample">Sample Page</Link>
          </li>
          {!loading && session && (
            <li>Signed in as {session.user?.email}</li>
          )}
          {!loading && !session && (
            <>
              <li>
                <button
                  onClick={() => {
                    onOpen();
                    setMode("SIGNIN");
                  }}
                >
                  Sign In
                </button>
              </li>
              <li>
                <button
                  onClick={() => {
                    onOpen();
                    setMode("SIGNUP");
                  }}
                >
                  Sign up
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </header>
  );
}
