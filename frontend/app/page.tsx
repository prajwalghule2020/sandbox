import Link from "next/link";
import { Play, Code2, Layers, CheckCircle } from "lucide-react";
import styles from "./Landing.module.scss";

export default function Home() {
  return (
    <main className={styles.landing}>
      {/* ---- Hero Section ---- */}
      <section className={styles.landing__hero}>
        <span className={styles.landing__tagline}>Learn by Doing</span>
        <h1 className={styles.landing__title}>
          Master SQL through Interactive Practice
        </h1>
        <p className={styles.landing__subtitle}>
          SQLStudio provides a clean, focused sandbox to write queries, test against real datasets, and get personalized AI hints without the setup hassle.
        </p>
        <Link href="/problems" className={styles.landing__cta}>
          <Play size={18} />
          Start Practicing Free
        </Link>
      </section>

      {/* ---- Video Preview Section ---- */}
      <section className={styles.landing__preview}>
        <div className={styles["landing__video-wrapper"]}>
          <video
            className={styles.landing__video}
            src="/homepage.mp4"
            autoPlay
            loop
            muted
            playsInline
          />
        </div>
      </section>

      {/* ---- Features Grid ---- */}
      <section className={styles.landing__features}>
        {/* Feature 1 */}
        <div className={styles.landing__feature}>
          <div className={styles["landing__feature-icon"]}>
            <Code2 size={20} />
          </div>
          <h3 className={styles["landing__feature-title"]}>In-Browser Editor</h3>
          <p className={styles["landing__feature-desc"]}>
            Write and execute PostgreSQL queries directly in your browser with syntax highlighting and auto-formatting.
          </p>
        </div>

        {/* Feature 2 */}
        <div className={styles.landing__feature}>
          <div className={styles["landing__feature-icon"]}>
            <Layers size={20} />
          </div>
          <h3 className={styles["landing__feature-title"]}>Isolated Workspaces</h3>
          <p className={styles["landing__feature-desc"]}>
            Every problem attempt spins up a fresh, isolated database schema so your messy queries won't break anything.
          </p>
        </div>

        {/* Feature 3 */}
        <div className={styles.landing__feature}>
          <div className={styles["landing__feature-icon"]}>
            <CheckCircle size={20} />
          </div>
          <h3 className={styles["landing__feature-title"]}>Smart Validation</h3>
          <p className={styles["landing__feature-desc"]}>
            Our testing engine compares your output data row-by-row, ignoring column aliases and order for robust grading.
          </p>
        </div>
      </section>

      {/* ---- Footer ---- */}
      <footer className={styles.landing__footer}>
        <p>&copy; {new Date().getFullYear()} SQLStudio. All rights reserved.</p>
      </footer>
    </main>
  );
}
