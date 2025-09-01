import getSingleData from "../../hooks/useCharacter";
import Header from "../header";
import styles from '../character/character.module.css';

export default function CharacterPage() {

    const id = window.location.pathname.split("/").pop() || "";
    const { data, isLoading, error } = getSingleData("character", id);

    if (error) {
        return <div>Error loading character data</div>;
    }

    if (isLoading) {
        return <div>Loading character data...</div>;
    }

    const handleBack = () => {
        window.history.back();
    };

    const handleLinks = (url: string) => {
        const path = url.replace(`${import.meta.env.VITE_BASE_URL}/`, '/');
        window.location.pathname = path;
    };

    return (
        <div className="container">
            <Header back={handleBack} />
            <h1 className={styles.characterName}>{data.name}</h1>
            <div className={styles.characterContainer}>
                <img className={styles.characterImage} src={data.image} alt={data.name} />
                <div className={styles.characterDetails}>
                    <p>Status: {data.status}</p>
                    <p>Species: {data.species}</p>
                    <p>Gender: {data.gender}</p>
                    <p>Origin: <a className={styles.characterLink} onClick={() => handleLinks(data.origin.url)}>{data.origin.name}</a></p>
                    <p>Location: <a className={styles.characterLink} onClick={() => handleLinks(data.location.url)}>{data.location.name}</a></p>
                </div>
            </div>
        </div>
    );
}