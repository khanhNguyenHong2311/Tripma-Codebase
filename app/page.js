import SelectionInputs from "@/components/HomePage/selectioninputs";
import styles from "./page.module.css";

export default function HomePage() {
  return (
    <main className={styles.home}>
      <SelectionInputs />
    </main>
  );
}
