import styles from "./header.module.css";
import "../../index.css"

type HeaderProps = {
    onNavigate?: (path: string) => void;
    back?: () => void;
};

export default function Header ({ onNavigate, back }: HeaderProps) {
    return (
        <header className={styles["app-header"]}>
            <h1><a href="/">Rick and Morty API Consumer</a></h1>
            {onNavigate && <nav className={styles["app-nav"]}>
                <ul className={styles["app-nav-list"]}>
                    <li className={styles["app-nav-item"]}><button onClick={() => onNavigate("character")}>Characters</button></li>
                    <li className={styles["app-nav-item"]}><button onClick={() => onNavigate("location")}>Locations</button></li>
                    <li className={styles["app-nav-item"]}><button onClick={() => onNavigate("episode")}>Episodes</button></li>
                </ul>
            </nav>}
            {back && <nav className={styles["app-nav"]}>
                <ul className={styles["app-nav-list"]}>
                    <li className={styles["app-nav-item"]}><button onClick={back}>Back</button></li>
                </ul>
            </nav>}
        </header>
    )
}