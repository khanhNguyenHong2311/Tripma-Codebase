import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import styles from "./navbar.module.css";

export default function Navbar({ onOpen, setMode }) {
  const { data: session, status } = useSession();
  const loading = status === "loading";

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link className={styles.logo} href="/" aria-label="Tripma home">
          <Image src="/logo.svg" alt="Tripma" width={105} height={30} priority />
        </Link>
        <ul>
          <li><Link href="/flights">Flights</Link></li>
          <li><a href="#hotels">Hotels</a></li>
          <li><a href="#packages">Packages</a></li>
          {!loading && session && <li className={styles.account}>{session.user?.email}</li>}
          {!loading && !session && (
            <>
              <li>
                <button
                  className={styles.signIn}
                  onClick={() => {
                    onOpen();
                    setMode("SIGNIN");
                  }}
                >
                  Sign in
                </button>
              </li>
              <li>
                <button
                  className={styles.signUp}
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
